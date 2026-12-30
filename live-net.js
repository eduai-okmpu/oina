'use strict';
/* Тікелей эфир: құрылғылар арасындағы байланыс.
   1. Құрылғылар делдал (MQTT over WebSocket) не қосалқы Nostr арқылы танысады. Тақырып пен кілт ойын кодынан шығады, сондықтан кодсыз қосылу мүмкін емес.
   2. Әр қосылушы сервермен жеке кілт жасайды (ECDH), әрі қарай бәрі сол кілтпен шифрланады.
   3. Мүмкін болса, WebRTC арқылы тікелей арна ашылады. Ол үзілсе, хабарлар қайтадан делдалмен жүреді. */
const RELAYS = window.OINA_RELAYS || ['wss://broker.emqx.io:8084/mqtt', 'wss://broker.hivemq.com:8884/mqtt'];
/** Қосалқы делдалдар: кәдімгі 443 порты, сондықтан мектеп желісі оларды әдетте жаппайды */
const BACKUP = window.OINA_BACKUP || ['wss://relay.primal.net', 'wss://relay.snort.social', 'wss://nos.lol'];
const ICE = window.OINA_ICE || [{ urls: ['stun:stun.l.google.com:19302', 'stun:stun.cloudflare.com:3478'] }];
const FRAME_MAX = 65536, SILENT = 13000, FORGET = 15 * 60000;
const utf = new TextEncoder(), unutf = new TextDecoder();
const bytes = n => crypto.getRandomValues(new Uint8Array(n));
const b64 = b => btoa(String.fromCharCode(...b)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
function join8(...parts) {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) { out.set(p, at); at += p.length; }
  return out;
}

/* ---------- таймер ---------- */
/** Worker ішіндегі таймер: бет артқы жоспарға кетсе де баяуламайды */
class Clock {
  constructor() {
    const src = 'const m={};onmessage=e=>{const [k,ms,rep]=e.data;if(ms<0){clearTimeout(m[k]);clearInterval(m[k]);delete m[k];return}' +
      'm[k]=rep?setInterval(()=>postMessage(k),ms):setTimeout(()=>{delete m[k];postMessage(k)},ms)}';
    const url = URL.createObjectURL(new Blob([src], { type: 'text/javascript' }));
    this.w = new Worker(url); this.url = url;
    this.id = 0; this.jobs = new Map();
    this.w.onmessage = e => { const j = this.jobs.get(e.data); if (!j) return; if (!j.rep) this.jobs.delete(e.data); j.fn(); };
  }
  add(ms, fn, rep) { const k = ++this.id; this.jobs.set(k, { fn, rep }); this.w.postMessage([k, Math.max(0, ms), rep]); return k; }
  after(ms, fn) { return this.add(ms, fn, false); }
  every(ms, fn) { return this.add(ms, fn, true); }
  clear(k) { if (this.jobs.delete(k)) this.w.postMessage([k, -1]); }
  stop() { this.w.terminate(); URL.revokeObjectURL(this.url); this.jobs.clear(); }
}

/* ---------- делдалдар ---------- */
/** Ортақ бөлігі: қосылу, үзілсе қайта қосылу, тыныштықты бақылау. Хаттаманы мұрагерлері біледі */
class Relay {
  constructor(url, topics, onData, onState) { Object.assign(this, { url, topics, onData, onState, up: false, tries: 0, dead: false }); }
  open() {
    if (this.dead) return this;
    let w;
    try { w = this.ws = new WebSocket(this.url, ...this.proto()); } catch { return this; }
    w.binaryType = 'arraybuffer';
    this.guard = setTimeout(() => w.close(), 9000);
    w.onopen = () => this.hello();
    w.onmessage = e => { this.heard = Date.now(); this.feed(e.data); };
    w.onclose = () => {
      clearTimeout(this.guard); clearInterval(this.beat);
      if (this.ws !== w) return;
      this.up = false;
      if (this.dead) return;
      this.onState?.(this);
      this.again = setTimeout(() => this.open(), Math.min(8000, 600 * 2 ** this.tries++) * (.7 + Math.random() * .6));
    };
    return this;
  }
  ready() {
    clearTimeout(this.guard); clearInterval(this.beat);
    this.up = true; this.tries = 0;
    this.beat = setInterval(() => { if (Date.now() - this.heard > 70000) this.ws.close(); else this.put(this.ping()); }, 25000);
    this.onState?.(this);
  }
  put(x) { if (this.ws?.readyState === 1) this.ws.send(x); }
  close() { this.dead = true; this.up = false; clearTimeout(this.again); clearTimeout(this.guard); clearInterval(this.beat); this.put(this.bye()); this.ws?.close(); }
}
/** MQTT 3.1.1, тек QoS 0 */
const mstr = s => { const b = utf.encode(s); return join8([b.length >> 8, b.length & 255], b); };
function packet(head, ...parts) {
  const body = join8(...parts), len = [];
  let n = body.length;
  do { let x = n & 127; n >>= 7; if (n) x |= 128; len.push(x); } while (n);
  return join8([head, ...len], body);
}
class Mqtt extends Relay {
  proto() { return ['mqtt']; }
  ping() { return new Uint8Array([0xc0, 0]); }
  bye() { return new Uint8Array([0xe0, 0]); }
  hello() { this.buf = new Uint8Array(0); this.put(packet(0x10, mstr('MQTT'), [4, 2, 0, 60], mstr('oina' + b64(bytes(9))))); }
  feed(data) {
    const chunk = new Uint8Array(data);
    let buf = this.buf.length ? join8(this.buf, chunk) : chunk;
    for (;;) {
      let len = 0, k = 1, more = true;
      while (more && k <= 4 && k < buf.length) { len |= (buf[k] & 127) << 7 * (k - 1); more = buf[k++] > 127; }
      if (more || buf.length < k + len) { if (more && k > 4) this.ws.close(); break; }
      this.packet(buf[0] >> 4, buf.subarray(k, k + len));
      buf = buf.subarray(k + len);
    }
    this.buf = buf;
  }
  packet(kind, body) {
    if (kind === 2) { if (body[1]) this.ws.close(); else this.put(packet(0x82, [0, 1], ...this.topics.flatMap(x => [mstr(x), [0]]))); }
    else if (kind === 9) this.ready();
    else if (kind === 3 && body.length > 2) { const n = body[0] << 8 | body[1]; this.onData(unutf.decode(body.subarray(2, 2 + n)), body.subarray(2 + n), this); }
  }
  pub(topic, data) { if (this.up) this.put(packet(0x30, mstr(topic), data)); }
}
/** Nostr: хабарлар сақталмайтын түрмен (ephemeral) жіберіледі. Қолтаңба кілті бір реттік, ол тек хаттаманың талабы */
class Nostr extends Relay {
  proto() { return []; }
  ping() { return '["REQ","p",{"kinds":[25050],"#x":["-"],"limit":1}]'; }
  bye() { return '["CLOSE","o"]'; }
  hello() { this.put(JSON.stringify(['REQ', 'o', { kinds: [25050], '#x': this.topics }])); }
  feed(data) {
    let m; try { m = JSON.parse(data); } catch { return; }
    if (m[0] === 'EOSE' && m[1] === 'o') this.ready();
    else if (m[0] === 'CLOSED' && m[1] === 'o') this.close();
    else if (m[0] === 'EVENT' && m[1] === 'o' && typeof m[2]?.content === 'string' && m[2].content.length < FRAME_MAX * 1.4) {
      const topic = m[2].tags?.find(x => x[0] === 'x')?.[1];
      let b; try { b = unb64(m[2].content); } catch { return; }
      if (this.topics.includes(topic)) this.onData(topic, b, this);
    }
  }
  pub(topic, data) {
    if (!this.up) return;
    const body = [0, stamp().pub, Math.floor(Date.now() / 1000), 25050, [['x', topic]], b64(data)];
    this.line = (this.line || Promise.resolve()).then(async () => {
      const id = await sha(utf.encode(JSON.stringify(body)));
      this.put(JSON.stringify(['EVENT', { id: hex(id), pubkey: body[1], created_at: body[2], kind: body[3], tags: body[4], content: body[5], sig: await stamp().sign(id) }]));
    }).catch(() => {});
  }
}
const sha = async b => new Uint8Array(await crypto.subtle.digest('SHA-256', b));
const hex = b => Array.from(b, x => x.toString(16).padStart(2, '0')).join('');
/** BIP-340 қолтаңбасы (secp256k1). Бірінші рет керек болғанда ғана есептеледі */
let stampOnce = null;
function stamp() {
  if (stampOnce) return stampOnce;
  const P = 2n ** 256n - 2n ** 32n - 977n, N = 0xfffffffffffffffffffffffffffffffebaaedce6af48a03bbfd25e8cd0364141n;
  const mod = (a, m = P) => { const r = a % m; return r < 0n ? r + m : r; };
  const inv = a => { let [x, y, u, v] = [mod(a), P, 1n, 0n]; while (x > 1n) { const q = y / x; [x, y, u, v] = [y - q * x, x, v - q * u, u]; } return mod(u); };
  const twice = ([x, y, z]) => { const s = mod(4n * x * y * y), m = mod(3n * x * x), x3 = mod(m * m - 2n * s); return [x3, mod(m * (s - x3) - 8n * y ** 4n), mod(2n * y * z)]; };
  // b нүктесі аффин түрінде (z = 1)
  const plus = (a, b) => {
    if (!a) return [...b, 1n];
    const [x, y, z] = a, zz = mod(z * z), u = mod(b[0] * zz - x), r = mod(b[1] * zz * z - y);
    const uu = mod(u * u), uuu = mod(uu * u), v = mod(x * uu), x3 = mod(r * r - uuu - 2n * v);
    return [x3, mod(r * (v - x3) - y * uuu), mod(z * u)];
  };
  const flat = ([x, y, z]) => { const i = inv(z), ii = mod(i * i); return [mod(x * ii), mod(y * ii * i)]; };
  const pow = [];
  for (let g = [0x79be667ef9dcbbac55a06295ce870b07029bfcdb2dce28d959f2815b16f81798n, 0x483ada7726a3c4655da4fbfc0e1108a8fd17b448a68554199c47d08ffb10d4b8n], k = 0; k < 256; k++) { pow.push(g); g = flat(twice([...g, 1n])); }
  const mul = k => { let r = null; for (let i = 0; k; i++, k >>= 1n) if (k & 1n) r = plus(r, pow[i]); return flat(r); };
  const num = b => BigInt('0x' + hex(b)), pad = n => n.toString(16).padStart(64, '0'), raw = h => Uint8Array.from(h.match(/../g), x => parseInt(x, 16));
  /** Нүктенің y мәні жұп болуы керек, әйтпесе кілт таңбасы ауысады */
  const even = () => { const k = mod(num(bytes(32)), N - 1n) + 1n, [x, y] = mul(k); return [x, y & 1n ? N - k : k]; };
  const [px, d] = even(), tag = sha(utf.encode('BIP0340/challenge'));
  stampOnce = { pub: pad(px), async sign(id) { const [rx, k] = even(), t = await tag, e = num(await sha(join8(t, t, raw(pad(rx)), raw(pad(px)), id))); return pad(rx) + pad(mod(k + e * d, N)); } };
  return stampOnce;
}
const dialMqtt = (...a) => new Mqtt(...a).open(), dialNostr = (...a) => new Nostr(...a).open();

/* ---------- кілттер ---------- */
/** Әр бағыттың өз белгісі бар: бір бағыттың хабарын екіншісіне қайта жіберу мүмкін емес */
const aad = (...x) => utf.encode(x.join('|'));
async function seal(key, text, tag) {
  const iv = bytes(12);
  return join8(iv, new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv, additionalData: tag }, key, utf.encode(text))));
}
async function unseal(key, b, tag) {
  return JSON.parse(unutf.decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: b.subarray(0, 12), additionalData: tag }, key, b.subarray(12))));
}
/** Кодтың өзі ешқайда жіберілмейді: одан бөлменің тақырыбы мен кілті ғана шығады. Экран коды ойынды басқарады, сондықтан оны табу қиынырақ */
async function roomOf(code) {
  const base = await crypto.subtle.importKey('raw', utf.encode(code), 'PBKDF2', false, ['deriveBits']);
  const all = new Uint8Array(await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: code.length > 6 ? 600000 : 200000, salt: utf.encode('oina:live:v1') }, base, 384));
  return { code, topic: 'oina1/' + b64(all.subarray(0, 16)), key: await crypto.subtle.importKey('raw', all.subarray(16), 'AES-GCM', false, ['encrypt', 'decrypt']) };
}
const EC = { name: 'ECDH', namedCurve: 'P-256' };
/** Сервер кілтін бет жаңарғанша сақтайды (keep), әйтпесе ойыншылар оны танымай қалады */
async function keyPair(keep, old) {
  if (old) return { own: await crypto.subtle.importKey('jwk', old.jwk, EC, false, ['deriveKey']), pub: old.pub, jwk: old.jwk };
  const k = await crypto.subtle.generateKey(EC, !!keep, ['deriveKey']);
  return { own: k.privateKey, pub: b64(new Uint8Array(await crypto.subtle.exportKey('raw', k.publicKey))), jwk: keep ? await crypto.subtle.exportKey('jwk', k.privateKey) : null };
}
/** QR ішіндегі қысқа із: ойыншы дәл сол серверге қосылғанын тексереді */
const printOf = async pub => b64(new Uint8Array(await crypto.subtle.digest('SHA-256', utf.encode(pub)))).slice(0, 8);
async function sharedKey(own, pub) {
  const other = await crypto.subtle.importKey('raw', unb64(pub), EC, false, []);
  return crypto.subtle.deriveKey({ name: 'ECDH', public: other }, own, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/* ---------- екі құрылғы арасындағы арна ---------- */
/** Жіберу: тікелей арна ашық болса сонымен, әйтпесе делдалмен. Қабылдау екеуінен де жүреді. */
class Pipe {
  constructor(side, relay, topic, head) {
    Object.assign(this, { side, relay, topic, head, top: 0, nums: new Set(), nOut: 0, ice: [], dials: 0, dialAt: 0, dc: null, pc: null, tokens: 40, raw: 300, gone: false });
    // Сервер сағаттың ауысқанына тәуелді болмауы керек, ал телефон ұйқыда өткен уақытты да санауы керек
    this.now = side === 'h' ? () => performance.now() : () => Date.now();
    this.seen = this.stamp = this.now();
    this.tx = this.rx = this.sig = Promise.resolve();
  }
  get direct() { return this.dc?.readyState === 'open' && !this.weak; }
  /** Бір құрылғы секундына 20 хабардан артық жібере алмайды */
  take() {
    this.refill();
    if (this.tokens < 1) return false;
    this.tokens--; return true;
  }
  refill() { const now = this.now(), d = now - this.stamp; this.stamp = now; this.tokens = Math.min(40, this.tokens + d / 50); this.raw = Math.min(300, this.raw + d / 4); }
  /** Шифры әлі тексерілмеген хабарлардың бөлек, кең шегі: бөгденің қоқысы ойыншының өз шегін жемейді */
  sift() { this.refill(); if (this.raw < 1) return false; this.raw--; return true; }
  tag(side) { return aad(side, this.id, this.salt); }
  send(o, text) {
    if (this.gone) return;
    if (this.direct) try { this.dc.send(text || JSON.stringify(o)); return; } catch { /* делдалға өтеміз */ }
    this.far(o);
  }
  far(o) {
    const text = JSON.stringify({ ...o, n: ++this.nOut });
    this.tx = this.tx.then(() => seal(this.key, text, this.tag(this.side))).then(b => this.relay.pub(this.topic, join8(this.head, b))).catch(() => {});
  }
  /** Делдалдан келген шифрлы хабар. Реті ауысса да қабылданады, бірақ қайталанған не тым ескі нөмір өтпейді */
  frame(b) {
    this.rx = this.rx.then(() => unseal(this.key, b, this.tag(this.side === 'h' ? 'c' : 'h'))).then(m => {
      const n = m.n;
      if (this.gone || !Number.isInteger(n) || n <= this.top - 64 || this.nums.has(n)) return;
      this.nums.add(n); this.top = Math.max(this.top, n);
      if (this.nums.size > 256) for (const k of this.nums) if (k <= this.top - 64) this.nums.delete(k);
      if (this.take()) this.got(m);
    }).catch(() => {});
  }
  got(m) {
    this.seen = this.now(); this.onseen?.();
    if (m.t === 'rtc') this.sig = this.sig.then(() => this.signal(m)).catch(() => this.hang());
    else this.onmsg(m);
  }
  peer() {
    this.hang();
    const pc = this.pc = new RTCPeerConnection({ iceServers: ICE });
    let ice = [], wait = 0;
    pc.onicecandidate = e => {
      if (!e.candidate || this.pc !== pc) return;
      ice.push(e.candidate.toJSON());
      wait ||= setTimeout(() => { wait = 0; if (this.pc === pc) this.far({ t: 'rtc', ice }); ice = []; }, 80);
    };
    pc.onconnectionstatechange = () => {
      if (this.pc !== pc) return;
      this.weak = pc.connectionState === 'disconnected';
      if (pc.connectionState === 'failed') this.hang();
      this.onpath?.();
    };
    return pc;
  }
  wire(dc) {
    dc.onopen = () => { this.dc = dc; this.dials = 0; this.onpath?.(); };
    dc.onclose = () => { if (this.dc === dc) { this.dc = null; this.onpath?.(); } };
    dc.onmessage = e => {
      if (this.gone || typeof e.data !== 'string' || e.data.length > FRAME_MAX || !this.take()) return;
      let m; try { m = JSON.parse(e.data); } catch { return; }
      if (m && m.t !== 'rtc') this.got(m);
    };
  }
  async dial() {
    this.dials++; this.dialAt = Date.now(); this.ice = [];
    const pc = this.peer();
    this.wire(pc.createDataChannel('oina'));
    await pc.setLocalDescription();
    this.far({ t: 'rtc', offer: pc.localDescription.sdp });
  }
  async signal(m) {
    if (m.offer && this.side === 'h') {
      const pc = this.peer();
      pc.ondatachannel = e => this.wire(e.channel);
      await pc.setRemoteDescription({ type: 'offer', sdp: m.offer });
      await pc.setLocalDescription();
      this.far({ t: 'rtc', answer: pc.localDescription.sdp });
    } else if (m.answer && this.side === 'c' && this.pc) await this.pc.setRemoteDescription({ type: 'answer', sdp: m.answer });
    else if (Array.isArray(m.ice) && this.ice.length < 80) this.ice.push(...m.ice.slice(0, 40));
    if (this.pc?.remoteDescription) for (const c of this.ice.splice(0)) await this.pc.addIceCandidate(c).catch(() => {});
  }
  hang() { const pc = this.pc; this.pc = this.dc = null; this.weak = false; pc?.close(); }
  end() { this.gone = true; this.hang(); }
}

/* ---------- сервер жағы ---------- */
class Hub {
  /** rooms: [{ code, role }], on: { msg(pipe, m), away(pipe), back(pipe), gone(pipe, left), sync(pipe, m), net() } */
  constructor(rooms, on, clock, limit, key) {
    Object.assign(this, { rooms, on, clock, limit, key, pipes: new Map(), knocks: 60, knockAt: performance.now() });
  }
  async open() {
    const [pair, ...keys] = await Promise.all([keyPair(true, this.key), ...this.rooms.map(r => roomOf(r.code))]);
    this.pair = pair; this.print = await printOf(pair.pub);
    keys.forEach((k, i) => Object.assign(this.rooms[i], k));
    if (this.shut) return;
    await new Promise((ok, no) => {
      const late = setTimeout(() => no(fail('live_net')), 12000);
      const args = [this.rooms.map(r => r.topic + '/h'), (...a) => this.data(...a), r => { if (r.up) { clearTimeout(late); ok(); } this.on.net?.(); }];
      this.relays = [...RELAYS.map(u => dialMqtt(u, ...args)), ...BACKUP.map(u => dialNostr(u, ...args))];
    });
    this.sweep = this.clock.every(3000, () => {
      const now = performance.now();
      // Үнсіз қалған ойыншы шығарылмайды: ол басқа қолданбаға ауысқан болуы мүмкін. Арнасы сақталып тұрады
      for (const p of this.pipes.values()) {
        const quiet = now - p.seen;
        if (p.member ? quiet > FORGET : quiet > SILENT || now - p.born > 60000) this.drop(p);
        else if (p.member && quiet > SILENT && !p.away) { p.away = true; this.on.away(p); }
      }
    });
  }
  get up() { return this.relays?.some(r => r.up); }
  data(topic, b, relay) {
    const room = this.rooms.find(r => r.topic + '/h' === topic);
    if (!room || b.length < 40 || b.length > FRAME_MAX) return;
    if (b[0] === 0) return this.knock(room, b.subarray(1), relay);
    const p = this.pipes.get(b64(b.subarray(1, 10)));
    if (p && p.room === room && p.sift()) p.frame(b.subarray(10));
  }
  async knock(room, b, relay) {
    const now = performance.now();
    this.knocks = Math.min(60, this.knocks + (now - this.knockAt) / 25); this.knockAt = now;
    if (this.knocks < 1) return;
    this.knocks--;
    let m; try { m = await unseal(room.key, b, aad('hi')); } catch { return; }
    if (this.shut || typeof m.c !== 'string' || !/^[\w-]{12}$/.test(m.c) || typeof m.k !== 'string') return;
    const old = this.pipes.get(m.c), topic = room.topic + '/c/' + m.c;
    const reply = async o => relay.pub(topic, join8([0], await seal(room.key, JSON.stringify(o), aad('ok', m.c))));
    if (old) { if (old.relay === relay) reply({ k: this.pair.pub, r: old.salt }); return; }
    // Қайта қосылғандардың ескі арналары біраз тұрады, сондықтан орын екі есе көп. Толса, әлі кірмегендердің ең ескісі шығады
    if (this.pipes.size >= this.limit * 2 + 10) {
      const idle = [...this.pipes.values()].find(x => !x.member) || [...this.pipes.values()].find(x => x.away);
      if (!idle) return reply({ no: 'full' });
      this.drop(idle);
    }
    const p = new Pipe('h', relay, topic, [1]);
    Object.assign(p, { id: m.c, salt: b64(bytes(9)), room, role: room.role, born: now, onpath: () => this.on.net?.() });
    p.onseen = () => { if (p.away) { p.away = false; this.on.back(p); } };
    p.onmsg = x => { if (x.t === '.') { p.send({ t: '.' }); if (p.member) this.on.sync(p, x); } else if (x.t === 'bye') this.drop(p, true); else this.on.msg(p, x); };
    this.pipes.set(m.c, p);
    try { p.key = await sharedKey(this.pair.own, m.k); } catch { this.pipes.delete(m.c); return; }
    reply({ k: this.pair.pub, r: p.salt });
  }
  drop(p, left) { if (!this.pipes.delete(p.id)) return; p.end(); this.on.gone(p, left); }
  /** Барлығына ортақ хабар бір-ақ рет мәтінге айналады */
  cast(o, who) { const text = JSON.stringify(o); for (const p of this.pipes.values()) if (p.member && !p.away && (!who || p.role === who)) p.send(o, text); }
  async close(say) {
    if (this.shut) return;
    this.shut = true;
    this.clock.clear(this.sweep);
    const all = [...this.pipes.values()];
    if (say) { for (const p of all) p.send({ t: 'bye' }); await Promise.all(all.map(p => p.tx)); await new Promise(r => setTimeout(r, 400)); }
    for (const p of all) p.end();
    this.pipes.clear();
    this.relays?.forEach(r => r.close());
  }
}

/* ---------- ойыншы мен экран жағы ---------- */
class Link {
  /** on: { open(), msg(m), down(), fail(code), state() }. pin: сервер кілтінің ізі, patient: бұрынғы орнына оралған ойыншы ұзағырақ күтеді */
  constructor(code, on, pin = '', patient = false) { Object.assign(this, { code, on, pin, since: Date.now(), ever: patient }); this.start(); }
  async start() {
    const round = this.round = {};
    const live = () => this.round === round && !this.shut;
    try {
      this.room ||= await roomOf(this.code);
      const pair = await keyPair();
      if (!live()) return;
      const raw = bytes(9), id = b64(raw), inbox = this.room.topic + '/c/' + id;
      const hi = await seal(this.room.key, JSON.stringify({ c: id, k: pair.pub }), aad('hi'));
      if (!live()) return;
      const knock = () => { for (const r of relays) if (r.up) r.pub(this.room.topic + '/h', join8([0], hi)); };
      const pipe = new Pipe('c', null, this.room.topic + '/h', join8([1], raw));
      pipe.id = id;
      const args = [[inbox], async (topic, b, relay) => {
        if (!live() || b.length > FRAME_MAX) return;
        if (b[0] === 1) return pipe.key && relay === pipe.relay && pipe.frame(b.subarray(1));
        if (pipe.relay) return;
        let m; try { m = await unseal(this.room.key, b.subarray(1), aad('ok', id)); } catch { return; }
        if (!live() || pipe.relay) return;
        if (m.no) return this.ever ? undefined : this.quit(m.no);
        if (typeof m.k !== 'string' || typeof m.r !== 'string') return;
        const print = await printOf(m.k);
        if (!live() || pipe.relay || (this.pin && this.pin !== print)) return;
        this.pin = print; pipe.salt = m.r; pipe.relay = relay;
        try { pipe.key = await sharedKey(pair.own, m.k); } catch { pipe.relay = null; return; }
        if (!live()) return;
        clearInterval(this.knocker); clearTimeout(this.spare);
        for (const r of relays) if (r !== relay) r.close();
        this.pipe = pipe; pipe.seen = Date.now(); this.ever = true;
        this.on.open();
        pipe.dial().catch(() => pipe.hang());
      }, r => { if (r.up && !pipe.relay) r.pub(this.room.topic + '/h', join8([0], hi)); }];
      const relays = this.relays = RELAYS.map(u => dialMqtt(u, ...args));
      // Желі негізгі порттарды жапса не сервердің өзі сондай желіде болса, қосалқы жолға көшеміз
      this.spare = setTimeout(() => { if (live() && !pipe.relay) relays.push(...BACKUP.map(u => dialNostr(u, ...args))); }, 3000);
      pipe.onmsg = m => { this.since = Date.now(); if (m.t !== '.') this.on.msg(m); };
      this.knocker = setInterval(knock, 1500);
      this.since = Math.max(this.since, this.ever ? 0 : Date.now());
      this.beatAt = Date.now();
      this.beat = setInterval(() => {
        const quiet = Date.now() - (this.pipe ? this.pipe.seen : this.since);
        if (this.pipe) { 
          // Телефон бетті қатырып қойған болса, алдымен ескі арнаны тексереміз
          const slept = Date.now() - this.beatAt > 9000; this.beatAt = Date.now();
          if (slept) return this.wake();
          if (quiet > SILENT) return this.redo();
          this.pipe.send({ t: '.', ...this.on.state?.() });
          // Тікелей арна бірінші реттен ашылмаса, тағы екі рет байқап көреміз
          if (!this.pipe.direct && this.pipe.dials < 3 && Date.now() - this.pipe.dialAt > 12000) this.pipe.dial().catch(() => pipe.hang());
        }
        else if (quiet > (this.ever ? 90000 : 20000)) this.quit(relays.some(r => r.up) ? this.ever ? 'lost' : 'nohost' : 'net');
      }, 4000);
    } catch (e) { console.error(e); if (live()) this.quit('net'); }
  }
  clean() { clearTimeout(this.asking); clearInterval(this.knocker); clearTimeout(this.spare); clearInterval(this.beat); this.pipe?.end(); this.pipe = null; this.relays?.forEach(r => r.close()); }
  redo() { this.since = Date.now(); clearTimeout(this.asking); this.clean(); this.on.down(); this.start(); }
  /** Ойыншы басқа қолданбадан оралды: ескі арна тірі болса, бірден жалғасады, әйтпесе бір секундтан кейін қайта қосыламыз */
  wake() {
    if (this.shut) return;
    this.beatAt = this.since = Date.now();
    const p = this.pipe, at = p?.seen;
    if (!p) return this.redo();
    const o = { t: '.', ...this.on.state?.() };
    p.send(o); p.far(o);
    clearTimeout(this.asking);
    this.asking = setTimeout(() => { if (this.pipe === p && p.seen === at) this.redo(); }, 1100);
  }
  send(o) { this.pipe?.send(o); }
  quit(code) { if (this.shut) return; this.close(); this.on.fail(code); }
  close(say) {
    if (this.shut) return;
    this.shut = true;
    const p = this.pipe;
    if (say && p) { p.send({ t: 'bye' }); p.tx.then(() => setTimeout(() => this.clean(), 150)); clearInterval(this.beat); } else this.clean();
  }
}

/* ---------- экран ұйықтамауы ---------- */
/** Wake Lock жоқ браузерде көрінбейтін бейне ойнап тұрады */
class Awake {
  constructor() { this.see = () => { if (!document.hidden) this.hold(); }; document.addEventListener('visibilitychange', this.see); this.hold(); }
  async hold() {
    if (this.dead) return;
    try {
      const lock = await navigator.wakeLock.request('screen');
      if (this.dead) return lock.release();
      this.lock = lock; this.ok = true;
    } catch { this.film(); }
  }
  film() {
    if (this.dead) return;
    if (this.video) { this.video.play().catch(() => {}); return; }
    try {
      const c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = 16;
      const v = this.video = document.createElement('video');
      Object.assign(v, { muted: true, playsInline: true, loop: true, srcObject: c.captureStream(2) });
      v.style.cssText = 'position:fixed;right:0;bottom:0;width:2px;height:2px;opacity:.01;pointer-events:none';
      this.draw = setInterval(() => { x.fillStyle = Date.now() % 1000 < 500 ? '#fff' : '#eee'; x.fillRect(0, 0, 16, 16); }, 500);
      document.body.append(v); v.play().then(() => { this.ok = true; }).catch(() => {});
    } catch { /* ескі браузер */ }
  }
  stop() { this.dead = true; document.removeEventListener('visibilitychange', this.see); this.lock?.release().catch(() => {}); clearInterval(this.draw); this.video?.srcObject?.getTracks().forEach(t => t.stop()); this.video?.remove(); }
}

/* ---------- құрылғыны тексеру ---------- */
async function probeDevice() {
  const out = { ok: false, cap: 0, base: false, rtc: false, relay: 0, load: 0, awake: 'wakeLock' in navigator || 'captureStream' in HTMLCanvasElement.prototype };
  out.base = !!(window.isSecureContext && crypto.subtle && window.WebSocket && window.Worker && window.RTCPeerConnection);
  if (!out.base) return out;
  const speed = async () => {
    // 100 ойыншыға бір сұрақ жіберудің уақыты
    const key = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, false, ['encrypt']);
    const data = { q: 'Сұрақ мәтіні '.repeat(80), o: Array.from({ length: 4 }, (_, i) => 'Жауап нұсқасы '.repeat(6) + i) };
    let best = Infinity;
    for (let k = 0; k < 4; k++) { const from = performance.now(); await Promise.all(Array.from({ length: 100 }, (_, i) => seal(key, JSON.stringify({ ...data, i }), aad('h')))); best = Math.min(best, performance.now() - from); }
    out.load = Math.round(best * 10) / 10;
  };
  const loop = async () => {
    const a = new RTCPeerConnection(), b = new RTCPeerConnection();
    try {
      a.onicecandidate = e => e.candidate && b.addIceCandidate(e.candidate).catch(() => {});
      b.onicecandidate = e => e.candidate && a.addIceCandidate(e.candidate).catch(() => {});
      const dc = a.createDataChannel('t');
      const open = new Promise(r => { dc.onopen = () => r(true); setTimeout(() => r(false), 3500); });
      await a.setLocalDescription(); await b.setRemoteDescription(a.localDescription);
      await b.setLocalDescription(); await a.setRemoteDescription(b.localDescription);
      out.rtc = await open;
    } catch { /* тікелей арна жоқ, делдал қалады */ } finally { a.close(); b.close(); }
  };
  const net = async () => {
    const from = performance.now();
    const relays = [];
    out.relay = await new Promise(r => { const args = [['oina1/probe/' + b64(bytes(9))], () => {}, x => x.up && r(Math.round(performance.now() - from))]; relays.push(...RELAYS.map(u => dialMqtt(u, ...args)), ...BACKUP.map(u => dialNostr(u, ...args))); setTimeout(() => r(0), 9000); });
    relays.forEach(r => r.close());
  };
  await speed(); await Promise.all([loop(), net()]);
  out.cap = !out.relay ? 0 : out.load < 30 && out.rtc ? 100 : out.load < 80 ? 60 : out.load < 250 ? 30 : 0;
  out.ok = out.cap > 0;
  return out;
}

/* ---------- QR ---------- */
/** Байт режимі, M деңгейі, 1–6 нұсқа (106 байтқа дейін). SVG path қайтарады */
function qrPath(text) {
  const data = utf.encode(text), CAP = [14, 26, 42, 62, 84, 106], ECC = [10, 16, 26, 18, 24, 16], BLOCKS = [1, 1, 1, 2, 2, 4], TOTAL = [16, 28, 44, 64, 86, 108];
  const v = CAP.findIndex(c => data.length <= c) + 1;
  if (!v) throw new Error('qr');
  const N = 17 + 4 * v, total = TOTAL[v - 1], ecc = ECC[v - 1], blocks = BLOCKS[v - 1];
  const bits = []; const put = (x, n) => { while (n--) bits.push(x >> n & 1); };
  put(4, 4); put(data.length, 8); data.forEach(b => put(b, 8)); put(0, Math.min(4, total * 8 - bits.length)); while (bits.length % 8) bits.push(0);
  const words = []; for (let i = 0; i < bits.length; i += 8) words.push(parseInt(bits.slice(i, i + 8).join(''), 2));
  for (let p = 0xec; words.length < total; p ^= 0xfd) words.push(p);
  const mul = (a, b) => { let r = 0; for (let i = 7; i >= 0; i--) { r = r << 1 ^ (r >> 7) * 0x11d; r ^= (b >> i & 1) * a; } return r; };
  const gen = Array(ecc).fill(0); gen[ecc - 1] = 1;
  for (let i = 0, root = 1; i < ecc; i++, root = mul(root, 2)) for (let j = 0; j < ecc; j++) { gen[j] = mul(gen[j], root); if (j + 1 < ecc) gen[j] ^= gen[j + 1]; }
  const per = total / blocks, parts = [];
  for (let b = 0; b < blocks; b++) {
    const d = words.slice(b * per, b * per + per), r = Array(ecc).fill(0);
    for (const x of d) { const f = x ^ r.shift(); r.push(0); gen.forEach((g, i) => { r[i] ^= mul(g, f); }); }
    parts.push([d, r]);
  }
  const flow = [];
  for (let i = 0; i < per; i++) for (const p of parts) flow.push(p[0][i]);
  for (let i = 0; i < ecc; i++) for (const p of parts) flow.push(p[1][i]);
  const M = Array.from({ length: N }, () => Array(N).fill(0)), F = Array.from({ length: N }, () => Array(N).fill(false));
  const set = (x, y, on) => { if (x >= 0 && y >= 0 && x < N && y < N) { M[y][x] = on ? 1 : 0; F[y][x] = true; } };
  for (let i = 0; i < N; i++) { set(6, i, i % 2 === 0); set(i, 6, i % 2 === 0); }
  for (const [cx, cy] of [[3, 3], [N - 4, 3], [3, N - 4]]) for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) { const d = Math.max(Math.abs(dx), Math.abs(dy)); set(cx + dx, cy + dy, d !== 2 && d !== 4); }
  if (v > 1) for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) set(N - 7 + dx, N - 7 + dy, Math.max(Math.abs(dx), Math.abs(dy)) !== 1);
  const format = m => {
    let r = m; for (let i = 0; i < 10; i++) r = r << 1 ^ (r >> 9) * 0x537;
    const f = (m << 10 | r) ^ 0x5412, bit = i => f >> i & 1;
    for (let i = 0; i <= 5; i++) set(8, i, bit(i));
    set(8, 7, bit(6)); set(8, 8, bit(7)); set(7, 8, bit(8));
    for (let i = 9; i < 15; i++) set(14 - i, 8, bit(i));
    for (let i = 0; i < 8; i++) set(N - 1 - i, 8, bit(i));
    for (let i = 8; i < 15; i++) set(8, N - 15 + i, bit(i));
    set(8, N - 8, 1);
  };
  format(0);
  let k = 0;
  for (let right = N - 1; right >= 1; right -= 2) {
    if (right === 6) right = 5;
    for (let s = 0; s < N; s++) for (let j = 0; j < 2; j++) {
      const x = right - j, y = (right + 1 & 2) === 0 ? N - 1 - s : s;
      if (!F[y][x] && k < flow.length * 8) { M[y][x] = flow[k >> 3] >> 7 - (k & 7) & 1; k++; }
    }
  }
  const RULE = [(x, y) => (x + y) % 2, (x, y) => y % 2, x => x % 3, (x, y) => (x + y) % 3, (x, y) => ((x / 3 | 0) + (y / 2 | 0)) % 2, (x, y) => x * y % 2 + x * y % 3, (x, y) => (x * y % 2 + x * y % 3) % 2, (x, y) => ((x + y) % 2 + x * y % 3) % 2];
  const flip = m => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (!F[y][x] && RULE[m](x, y) === 0) M[y][x] ^= 1; };
  const cost = () => {
    let c = 0, dark = 0;
    for (let y = 0; y < N; y++) for (let a = 1, b = 1, x = 0; x < N; x++) {
      dark += M[y][x];
      if (x) { a = M[y][x] === M[y][x - 1] ? a + 1 : 1; b = M[x][y] === M[x - 1][y] ? b + 1 : 1; c += (a === 5) * 3 + (a > 5) + (b === 5) * 3 + (b > 5); }
      if (x && y && M[y][x] === M[y][x - 1] && M[y][x] === M[y - 1][x] && M[y][x] === M[y - 1][x - 1]) c += 3;
    }
    return c + Math.abs(dark / N / N - .5) * 200;
  };
  let best = 0, low = Infinity;
  for (let m = 0; m < 8; m++) { format(m); flip(m); const c = cost(); if (c < low) { low = c; best = m; } flip(m); }
  format(best); flip(best);
  let d = '';
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (M[y][x]) { let w = 1; while (x + w < N && M[y][x + w]) w++; d += `M${x} ${y}h${w}v1h-${w}z`; x += w - 1; }
  return { d, size: N };
}
