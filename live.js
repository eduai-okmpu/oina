'use strict';
/* Тікелей эфир: ережелер (Arena), сервер (LiveHost), үлкен экран (Stage) және ойыншы (Seat) */
Object.assign(I18N, {
  lvShow: 'Сұрақ телефонда да көрінсін', lvLook: 'Экранға қараңыз', lvReading: 'Сұрақ оқылуда', lvPart: 'Дұрыс жауап', lvSpeed: 'Жылдамдық', lvBehind: '{0} сізден {1} ұпай алда', lvEqual: '{0} ойыншымен ұпайыңыз тең', lvDrum: 'Жеңімпаздар анықталуда…',
  lvHow: 'Қалай өткіземіз?', lvBoth: 'Сервер және экран', lvBothP: 'Осы құрылғы ойынды жүргізеді, сұрақтар да осында көрінеді.',
  lvOnly: 'Тек сервер', lvOnlyP: 'Осы құрылғы пульт болады. Сыныптағы экран бөлек кодпен қосылады.',
  lvStart: 'Эфирді ашу', lvOpening: 'Ашылуда…', lvTime: 'Бір сұраққа уақыт', lvAuto: 'Келесі сұраққа өзі өтеді', lvMix: 'Сұрақтарды араластыру',
  lvChecking: 'Құрылғы тексерілуде…', lvCan: 'Құрылғы тексерілді: сервер бола алады, {0} ойыншыға дейін', lvCant: 'Бұл құрылғы немесе желі сервер бола алмайды',
  lvC_base: 'браузер', lvC_load: 'қуаты: 100 хабар {0} мс', lvC_rtc: 'тікелей арна', lvC_relay: 'желі: {0} мс', lvC_awake: 'экран ұйықтамайды',
  lvGuestHost: 'Тиын берілуі үшін аккаунтқа кіріңіз. Кірмей де ойнатуға болады.', lvBack: 'Аяқталмаған эфир бар', lvResume: 'Эфирге оралу', lvDrop: 'Эфирді өшіру',
  lvJoinT: 'Ойынға қосылу', lvJoinP: 'Экрандағы 6 саннан тұратын кодты енгізіңіз немесе QR кодты сканерлеңіз.', lvCode: 'Ойын коды', lvJoin: 'Қосылу', lvScreenHint: 'Экран болып қосылу үшін сервердегі 8 саннан тұратын кодты енгізіңіз.',
  lvWho: 'Сізді қалай атаймыз?', lvPick: 'Аватар таңдаңыз', lvEnter: 'Ойынға кіру', lvGuest: 'Аккаунтсыз ойнауға болады. Тиын жинау үшін алдымен кіріңіз.', lvAs: 'Тиын {0} аккаунтына түседі.',
  lvFinding: 'Ойын ізделуде…', lvIn: 'Сіз ойындасыз!', lvWait: 'Ойын басталғанша экранға қараңыз.', lvConnecting: 'Байланыс қалпына келтірілуде…', lvBecame: 'Экран қосылды',
  lvScan: 'Телефонмен сканерлеңіз', lvOr: 'немесе сайтта «Эфир» бетінде кодты енгізіңіз', lvNobody: 'Ойыншыларды күтіп тұрмыз…', lvPlayers: '{0} ойыншы', lvScreenCode: 'Экран коды', lvScreenOn: 'Қосылған экран: {0}',
  lvGo: 'Ойынды бастау', lvNext: 'Келесі', lvPause: 'Үзіліс', lvPlay: 'Жалғастыру', lvAgain: 'Қайта ойнау', lvSet: 'Баптау', lvEnd: 'Эфирді жабу', lvFinish: 'Ойынды аяқтау', lvLock: 'Жаңа ойыншыларды қоспау', lvKick: 'Шығару', lvClosed: 'Жабық',
  lvReady: 'Дайындалыңыз', lvAnswers: 'Жауап берді: {0} / {1}', lvSent: 'Жауап қабылданды', lvLate: 'Жауап бермедіңіз', lvGood: 'Дұрыс!', lvBad: 'Қате', lvGain: '+{0} ұпай', lvPlace: '{0}-орын', lvScore: '{0} ұпай', lvOf: '{0} ойыншының ішінде', lvStreak: 'Қатарынан {0} дұрыс',
  lvTable: 'Кесте', lvFinal: 'Ойын қорытындысы', lvRight: '{0} / {1} дұрыс', lvYou: 'сіз', lvNet: 'Тікелей: {0}, делдалмен: {1}', lvAsleep: 'Экран ұйықтамайды', lvHidden: 'Бұл бетті жаппаңыз: ойын осы құрылғыда жүріп жатыр.',
  lvCoin: '+{0} тиын', lvCoin_wait: 'Тиын есептелуде…', lvCoin_few: 'Тиын 6 ойыншыдан бастап беріледі', lvCoin_login: 'Тиын жинау үшін аккаунтқа кіріңіз', lvCoin_host: 'Сервер аккаунтқа кірмеген, сондықтан тиын берілмейді', lvCoin_full: 'Бүгінгі тиын шегі толды', lvCoin_short: 'Тиын кемінде 4 сұрақты ойынға беріледі', lvCoin_none: 'Бұл жолы тиын берілмеді', lvCoin_err: 'Тиын есептелмеді',
  lvBye: 'Эфир аяқталды', lvByeP: 'Қатысқаныңызға рақмет!', lvHome: 'Басты бетке',
  e_nohost: 'Мұндай кодпен ашық ойын табылмады. Кодты тексеріңіз.', e_lost: 'Сервермен байланыс үзілді.', e_full: 'Ойын толы. Жүргізушіден сұраңыз.', e_locked: 'Жүргізуші жаңа ойыншыларды қоспайды.', e_kicked: 'Жүргізуші сізді ойыннан шығарды.', e_live_net: 'Эфир желісіне қосыла алмадық. Интернетті немесе мектеп желісінің шектеуін тексеріңіз.', e_live_few: 'Эфирге кемінде бір сұрақ керек.', e_live_code: 'Код 6 немесе 8 саннан тұрады.', lvSending: 'Жіберілуде…', lvSoon: 'Келесі сұрақты күтіңіз.', lvLeave: 'Ойыннан шығу',
  e_elsewhere: 'Осы ойынға басқа бетте қосылдыңыз.'
});
const RUN = ['count', 'read', 'ask', 'reveal', 'board'], DRUM = 4300;
/** Сұрақты оқуға берілетін уақыт мәтіннің ұзындығына қарай */
const readTime = text => Math.max(3000, Math.min(9000, 2200 + text.replace(/\\[a-z]+|[${}\\^_]/gi, '').length * 48));
const LIVE_SEC = [10, 20, 30, 45, 60], LIVE_KEY = 'oina_live', LIVE_MIN = 6;
const digits = n => { let s = ''; while (s.length < n) for (const b of bytes(n)) if (b < 250 && s.length < n && (s || b % 10)) s += b % 10; return s; };
const spaced = c => c.replace(c.length === 6 ? /(\d{3})(?=\d)/g : /(\d{4})(?=\d)/g, '$1 ');
/** Орын браузерде 4 сағат сақталады: қойынды жабылса да, QR қайта сканерленсе де, ойыншы өз ұпайына оралады */
const seatBox = {
  key: 'oina_seat',
  get() { try { const v = JSON.parse(localStorage.getItem(this.key)); return v && Date.now() - v.at < 144e5 ? v : null; } catch { return null; } },
  set(v) { try { localStorage.setItem(this.key, JSON.stringify({ ...v, at: Date.now() })); } catch { /* жеке терезе */ } },
  del() { try { localStorage.removeItem(this.key); } catch { /* жабық */ } }
};
const sess = { get(k) { try { return JSON.parse(sessionStorage.getItem(k)); } catch { return null; } }, set(k, v) { try { sessionStorage.setItem(k, JSON.stringify(v)); } catch { /* орын жоқ */ } }, del(k) { try { sessionStorage.removeItem(k); } catch { /* жабық */ } } };
const someText = (x, n) => typeof x === 'string' ? x.replace(/[\u0000-\u001f\u007f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g, '').trim().slice(0, n) : '';

/* ================= Ережелер ================= */
/** Ойынның жалғыз шынайы күйі. Экранмен де, желімен де тікелей жұмыс істемейді. */
class Arena {
  /** out: { cast(), me(player), extra(), final(), save() } */
  constructor({ title, questions, opt, out, clock, cap }) {
    Object.assign(this, { title, Q: questions, opt, out, clock, cap, players: new Map(), known: new Set(), banned: new Set(), next: 1, ph: 'lobby', i: -1, order: [], v: 0, lock: false, hold: false, game: b64(bytes(12)) });
  }
  get list() { return [...this.players.values()]; }
  get n() { return this.order.length || this.Q.length; }
  join(m) {
    const secret = someText(m.s, 40), name = someText(m.name, 24);
    if (secret.length < 16) return 'net';
    let p = this.list.find(x => x.secret === secret);
    if (this.banned.has(secret) || (m.id && this.banned.has(m.id))) return 'kicked';
    if (!p) {
      if (this.lock && !this.known.has(secret)) return 'locked';
      if (this.players.size >= this.cap) return 'full';
      if (name.length < 2) return 'name_format';
      const used = new Set(this.list.map(x => x.name.toLowerCase()));
      let own = name; for (let k = 2; used.has(own.toLowerCase()); k++) own = name.slice(0, 21) + ' ' + k;
      p = { no: this.next++, secret, name: own, score: 0, time: 0, right: 0, streak: 0, tries: 0, place: 0, was: 0, last: null, rev: 0, log: [], hist: '' };
      this.players.set(p.no, p); this.known.add(secret);
    }
    p.ava = avaAt(m.ava) >= 0 ? m.ava : '';
    this.badge(p, m);
    p.on = true;
    this.out.extra(); this.out.save();
    return p;
  }
  /** Тиынға арналған рұқсат кейінірек те келуі мүмкін: аккаунт тексеріліп біткен соң */
  badge(p, m) { if (typeof m.id === 'string' && /^U-[A-Z0-9]{8}$/.test(m.id)) { p.uid = m.id; p.pass = someText(m.pass, 60); } }
  back(p) { p.on = true; this.out.extra(); }
  /** gone: ойыншы «шығу» басты. Жай ғана үнсіз қалған адамның орны мен ұпайы сақталады */
  left(p, gone) { p.on = false; if (gone && this.ph === 'lobby') this.players.delete(p.no); this.out.extra(); this.full(); }
  kick(no) { const p = this.players.get(no); if (p) { this.players.delete(no); this.banned.add(p.secret); if (p.uid) this.banned.add(p.uid); this.out.extra(); this.full(); } return p; }

  /* --- кезеңдер --- */
  phase(ph, ms, then) {
    this.clock.clear(this.timer);
    this.ph = ph; this.hold = false; this.then = then; this.ends = ms ? performance.now() + ms : 0;
    this.timer = ms ? this.clock.after(ms, then) : 0;
    this.v++; this.out.cast(); this.out.extra(); this.out.save();
  }
  start() {
    const all = this.Q.map((_, i) => i);
    this.order = this.opt.mix ? shuffle(all) : all;
    for (const p of this.list) Object.assign(p, { score: 0, time: 0, right: 0, streak: 0, tries: 0, place: 0, was: 0, last: null, coin: null, hist: '', log: [] });
    this.i = -1; this.game = b64(bytes(12)); this.phase('count', 3000, () => this.ask());
  }
  ask() {
    if (this.i + 1 >= this.order.length) return this.finish();
    this.i++; this.setQ();
    // Алдымен сұрақтың өзі ғана көрінеді: оқып үлгеру керек, жылдамдық жауаптар шыққаннан бастап есептеледі
    this.phase('read', readTime(this.q.t), () => this.open());
  }
  setQ() {
    const q = this.Q[this.order[this.i]];
    this.mix = optionOrder(q);
    this.q = { t: q.text, o: this.mix.map(k => q.options[k]), ...(isTf(q) ? { kind: 'tf' } : {}) };
    this.key = this.mix.indexOf(q.correct); this.ex = q.explanation || '';
    this.sec = this.opt.sec;
    for (const p of this.list) p.last = null;
  }
  open() { this.t0 = performance.now(); this.phase('ask', this.sec * 1000 + 700, () => this.reveal()); }
  /** Жауаптың уақытын сервер өлшейді. Ойыншының өз өлшемі желі кідірісін ғана түзетеді */
  answer(p, m) {
    if (this.ph !== 'ask' || this.hold || p.last || m.q !== this.i || !Number.isInteger(m.o) || m.o < 0 || m.o >= this.q.o.length) return this.out.me(p);
    const here = performance.now() - this.t0, e = Math.max(0, here - 700, Math.min(here, Number.isFinite(m.e) ? m.e : here));
    p.last = { o: m.o, e: Math.min(e, this.sec * 1000) };
    p.tries++;
    this.out.me(p); this.out.extra(); this.full();
  }
  /** Барлығы жауап берсе, уақыттың біткенін күтпейміз */
  full() {
    if (this.ph !== 'ask' || this.hold) return;
    const on = this.list.filter(p => p.on);
    if (!on.length || on.some(p => !p.last)) return;
    this.clock.clear(this.timer); this.ends = performance.now() + 450; this.timer = this.clock.after(450, () => this.reveal());
  }
  reveal() {
    if (this.ph !== 'ask') return;
    this.bars = this.q.o.map(() => 0);
    for (const p of this.list) {
      const a = p.last ||= { o: -1, e: this.sec * 1000 };
      a.ok = a.o === this.key; a.add = 0; a.done = true;
      if (a.o >= 0) this.bars[a.o]++;
      p.time += a.e;
      if (a.ok) {
        // 500 дұрыс жауапқа, 500-ге дейін жылдамдыққа, қатарынан екіншісінен бастап әр дұрысқа тағы 100 (ең көбі 500)
        p.right++; p.streak++;
        a.speed = a.e < 500 ? 500 : Math.round(500 * (1 - a.e / (this.sec * 1000)));
        a.bonus = Math.min(p.streak - 1, 5) * 100;
        a.add = 500 + a.speed + a.bonus; p.score += a.add;
      } else p.streak = 0;
      (p.log ||= []).push([this.order[this.i], a.o < 0 ? -1 : this.mix[a.o]]);
    }
    this.rank();
    this.phase('reveal', this.opt.auto ? this.ex ? 8000 : 5000 : 0, () => this.board());
  }
  rank() {
    this.table = this.list.sort((a, b) => b.score - a.score || a.time - b.time || a.no - b.no);
    this.table.forEach((p, k) => { p.was = p.place || k + 1; p.place = k + 1; });
  }
  board() { if (this.i + 1 >= this.order.length) return this.finish(); this.phase('board', this.opt.auto ? 4500 : 0, () => this.ask()); }
  finish() { this.rank(); this.phase('final', DRUM, () => {}); this.out.final(); }
  again() { this.i = -1; this.order = []; for (const p of this.list) if (!p.on && !p.tries) this.players.delete(p.no); this.phase('lobby', 0); }
  forward() {
    if (this.hold) this.pause();
    ({ lobby: () => this.list.some(p => p.on) && this.start(), count: () => this.ask(), read: () => this.open(), ask: () => this.reveal(), reveal: () => this.board(), board: () => this.ask() })[this.ph]?.();
  }
  pause() {
    if (!RUN.includes(this.ph)) return;
    if (this.hold) {
      this.hold = false;
      const off = performance.now() - this.froze; this.t0 += off;
      if (this.ends) { this.ends += off; this.timer = this.clock.after(this.ends - performance.now(), this.then); }
    } else { this.hold = true; this.froze = performance.now(); this.clock.clear(this.timer); }
    this.v++; this.out.cast(); this.out.extra();
  }
  set(o) {
    if (LIVE_SEC.includes(o.sec)) this.opt.sec = o.sec;
    if (typeof o.mix === 'boolean') this.opt.mix = o.mix;
    if (typeof o.lock === 'boolean') this.lock = o.lock;
    if (typeof o.show === 'boolean') this.opt.show = o.show;
    if (typeof o.auto === 'boolean' && o.auto !== this.opt.auto) {
      this.opt.auto = o.auto;
      // Нәтиже көрініп тұрғанда ауыстырылса, таймер бірден іске қосылады не тоқтайды
      if (this.ph === 'reveal' || this.ph === 'board') {
        this.clock.clear(this.timer);
        this.ends = o.auto ? (this.hold ? this.froze : performance.now()) + 3500 : 0;
        if (o.auto && !this.hold) this.timer = this.clock.after(3500, this.then);
      }
    }
    this.out.extra(); this.out.save();
  }
  /** next пен pause батырма салынған кезеңнің нөмірін әкеледі: қос басу келесі кезеңді аттап кетпейді */
  command(c, x) { ({ next: () => x === this.v && this.forward(), pause: () => x === this.v && this.pause(), again: () => this.ph === 'final' && this.again(), finish: () => RUN.includes(this.ph) && this.i >= 0 && this.finish(), set: () => x && typeof x === 'object' && this.set(x) })[c]?.(); }

  /* --- желіге шығатын көріністер --- */
  /** hide: сұрақ тек үлкен экранда көрінетін режимде ойыншыға мәтін жіберілмейді */
  view(hide) {
    const s = { ph: this.ph, i: this.i, n: this.n, title: this.title, hold: this.hold };
    if (this.ph === 'lobby') return s;
    s.sec = this.sec; s.left = Math.max(0, (this.ends || 0) - (this.hold ? this.froze : performance.now()));
    if (this.ph === 'read') { s.all = readTime(this.q.t); s.q = hide ? { hide } : { t: this.q.t, kind: this.q.kind }; }
    if (this.ph === 'ask' || this.ph === 'reveal') { s.q = hide ? { hide, kind: this.q.kind, o: this.q.o.map((x, k) => this.ph === 'reveal' && k === this.key ? x : '') } : this.q; if (this.ph === 'ask') s.left = Math.max(0, s.left - 700); }
    if (this.ph === 'reveal') Object.assign(s, { key: this.key, ex: this.ex, bars: this.bars });
    if (this.ph === 'board') s.top = this.table.slice(0, 5).map(p => [p.no, p.name, p.ava, p.score, p.last?.add || 0, p.was, p.streak]);
    if (this.ph === 'final') s.n = this.i + 1;
    if (this.ph === 'final') s.top = this.table.map(p => [p.no, p.name, p.ava, p.score, p.right]);
    return s;
  }
  mine(p) {
    const a = p.last, up = this.table?.[p.place - 2];
    return { no: p.no, rev: p.rev, name: p.name, ava: p.ava, i: this.i, score: p.score, place: p.place, of: this.players.size, streak: p.streak, right: p.right, o: a ? a.o : null, ...(a?.done ? { ok: a.ok, add: a.add, speed: a.speed, bonus: a.bonus } : {}), ...(p.place > 1 && up ? { up: [up.name, up.score - p.score] } : {}), coin: p.coin || null, hist: p.hist || '' };
  }
  extra() {
    return { v: this.v, opt: this.opt, lock: this.lock, ph: this.ph, hold: this.hold, on: this.list.filter(p => p.on).length, done: this.list.filter(p => p.on && p.last).length, people: this.list.map(p => [p.no, p.name, p.ava, p.on ? 1 : 0, p.score, p.last ? 1 : 0]) };
  }
  dump() { return { title: this.title, Q: this.Q, opt: this.opt, lock: this.lock, ph: this.ph, i: this.i, order: this.order, next: this.next, game: this.game, paid: this.paid, v: this.v, known: [...this.known], banned: [...this.banned], players: this.list.map(({ on, ...p }) => p) }; }
  /** Бет жаңарса, сол сұрақ қайта қойылады */
  revive(d) {
    Object.assign(this, { lock: d.lock, i: d.i, order: d.order, next: d.next, game: d.game, paid: d.paid, known: new Set(d.known), banned: new Set(d.banned), v: (d.v || 0) + 20 });
    // Нөмірлер тек өседі, сондықтан ойыншы ескі күйді жаңасынан ажырата алады
    for (const p of d.players) this.players.set(p.no, { ...p, on: false, rev: p.rev + 20 });
    if (d.ph === 'lobby') return;
    this.rank();
    if (d.ph === 'final') { this.ph = 'final'; this.v++; return; }
    if (this.i < 0) { this.ph = 'count'; this.then = () => this.ask(); }
    else if (d.ph === 'read' || d.ph === 'ask') { this.setQ(); this.ph = 'read'; this.then = () => this.open(); } else { this.ph = 'board'; this.then = () => this.ask(); }
    this.v++; this.hold = true; this.froze = performance.now(); this.ends = this.froze + 3000; this.t0 = this.froze;
  }
}

/* ================= Ортақ бөлшектер ================= */
const liveFace = (ava, name, cls) => face({ avatar: ava, name: name || '?', id: name }, cls);
const put = (box, ...kids) => box.replaceChildren(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false));
const setPlaying = on => document.body.classList.toggle('playing', on);
/** Уақыт жолағы CSS анимациясымен жүреді, JS тек секундты жаңартады */
function liveTimer(S) {
  const sec = h('span', {}), chip = h('div', { cls: 'time-left' }, icon('quiz', 21), sec), bar = h('b'), strip = h('div', { cls: 'time-strip' }, bar);
  const end = performance.now() + S.left, all = S.sec * 1000;
  const tick = () => {
    const left = S.hold ? S.left : Math.max(0, end - performance.now());
    sec.textContent = String(Math.ceil(left / 1000));
    chip.parentNode?.classList.toggle('urgent', left <= 5000);
    if (!S.hold && left > 0 && chip.isConnected) setTimeout(tick, left % 1000 + 15);
  };
  bar.style.transform = `scaleX(${S.left / all})`;
  if (!S.hold && bar.animate) bar.animate([{ transform: `scaleX(${S.left / all})` }, { transform: 'scaleX(0)' }], { duration: S.left, fill: 'forwards' });
  queueMicrotask(tick);
  return [chip, strip];
}
function liveCount(S) {
  const num = h('strong', { cls: 'lv-num' });
  const end = performance.now() + S.left;
  const tick = () => {
    const left = end - performance.now(), k = Math.ceil(left / 1000);
    if (k > 0) { num.textContent = String(k); if (!calm() && num.animate) num.animate([{ transform: 'scale(1.5)', opacity: .2 }, { transform: 'scale(1)', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.42,.45,1)' }); }
    if (!S.hold && left > 1000) setTimeout(() => num.isConnected && tick(), left % 1000 + 10);
  };
  tick();
  return h('div', { cls: 'lv-count print' }, h('p', {}, rich(S.title)), num, h('p', {}, t('lvReady')));
}
/** Сұрақ жалғыз көрсетіледі, жауаптары әлі жоқ */
function liveRead(S) {
  const bar = h('b'), all = S.all || S.left;
  bar.style.transform = `scaleX(${1 - S.left / all})`;
  if (!S.hold && bar.animate) bar.animate([{ transform: `scaleX(${1 - S.left / all})` }, { transform: 'scaleX(1)' }], { duration: S.left, fill: 'forwards' });
  return h('div', { cls: 'lv-count lv-read print' }, h('p', {}, t('question', S.i + 1, S.n), S.q.kind === 'tf' && h('span', { cls: 'badge' }, t('kind_tf'))), S.q.hide ? h('h1', {}, t('lvLook')) : h('div', { cls: 'q-text' }, rich(S.q.t)), h('div', { cls: 'time-strip' }, bar));
}
/** Ұпай санағышы: ескі мәннен жаңасына жүгіріп жетеді */
function countUp(el, from, to, wait = 0, ms = 700) {
  if (calm() || from === to) { el.textContent = String(to); return; }
  el.textContent = String(from);
  const at = performance.now() + wait, step = now => { const u = Math.max(0, Math.min(1, (now - at) / ms)); el.textContent = String(Math.round(from + (to - from) * (1 - (1 - u) ** 3))); if (u < 1 && el.isConnected) requestAnimationFrame(step); };
  requestAnimationFrame(step);
}
function rankRow([no, name, ava, score, extra], place, tail, mine) {
  return h('li', { cls: 'lv-row' + (mine ? ' mine' : ''), 'data-no': no }, h('b', { cls: 'lv-place' }, String(place)), liveFace(ava, name), h('span', { cls: 'lv-name' }, name, mine && h('small', {}, t('lvYou'))), tail && h('small', { cls: 'lv-tail' }, tail), h('strong', {}, String(score)));
}
/** slow: үшінші, екінші, бірінші орын кезекпен шығады */
function podium(top, slow) {
  const box = h('div', { cls: 'lv-podium' + (slow ? ' slow' : '') });
  for (const k of [1, 0, 2]) { const p = top[k]; if (p) box.append(h('div', { cls: 'lv-step s' + (k + 1) }, liveFace(p[2], p[1], 'huge'), h('strong', {}, p[1]), h('span', {}, t('lvScore', p[3])), h('i', {}, String(k + 1)))); }
  return box;
}
const fullTable = (S, no) => h('ol', { cls: 'lv-table' }, S.top.map((r, k) => rankRow(r, k + 1, t('lvRight', r[4], S.n), r[0] === no)));

/* ================= Үлкен экран және пульт ================= */
/** Сервердің өзінде де, бөлек экранда да жұмыс істейді. send(cmd, val) бұйрықты серверге береді */
class Stage {
  constructor(box, send, { pult = false, host = false, code = '', screen = '' }) {
    Object.assign(this, { box, send, pult, host, code, screen, X: null, S: null });
    this.main = h('div', { cls: 'lv-main' }); this.bar = h('div', { cls: 'lv-bar' });
    this.state = h('span', { cls: 'hint lv-state', role: 'status' });
    this.name = h('span', { cls: 'play-name' });
    const top = h('header', { cls: 'play-top' }, h('div', { cls: 'game-brand' }, h('img', { src: 'assets/logo.svg', alt: '' }), 'Ойна'), this.name, this.chip = h('span', { cls: 'lv-chip' }), !pult && soundButton('oina_sound'), document.fullscreenEnabled && control('fullscreen', t('screen'), () => this.full()));
    box.replaceChildren(top, this.main, this.bar, this.state);
    box.classList.toggle('pult', pult);
  }
  async full() { try { document.fullscreenElement ? await document.exitFullscreen() : await document.documentElement.requestFullscreen(); } catch { toast(t('screenError')); } }
  setCode(code, screen, print) { this.code = code; this.print = print || ''; this.screen = screen || ''; this.chip.replaceChildren(t('lvCode') + ': ', h('b', {}, spaced(code))); }
  shared(S) {
    const was = this.S?.ph; this.S = S; this.cue(S, was);
    this.name.replaceChildren(rich(S.title));
    this.main.className = 'lv-main ph-' + S.ph; this.live = null;
    (this.pult && S.ph !== 'final' ? this.desk : this[S.ph]).call(this, S);
    if (this.X) this.extra({ ...this.X, ph: S.ph, hold: S.hold, done: S.hold ? this.X.done : 0 });
  }
  extra(X) {
    if (!X) return;
    this.X = X;
    this.live?.(X);
    this.controls(X);
    if (this.dialog?.open) this.fill?.(X);
  }
  /** Дыбысты тек үлкен экран шығарады, пульт үнсіз */
  cue(S, was) {
    clearTimeout(this.beeps);
    if (this.pult) return;
    Sound.use('oina_sound');
    Sound.music(S.hold ? null : { lobby: 'lobby', ask: 'think' }[S.ph]);
    if (S.hold || was === S.ph) return;
    const beep = (name, left) => { if (left > 0) this.beeps = setTimeout(() => { sfx(name); beep(name, left - 1); }, 1000); };
    if (S.ph === 'count') { sfx('count'); beep('count', 2); }
    if (S.ph === 'read') sfx('read');
    if (S.ph === 'ask') { sfx('go'); if (S.left > 6000) this.beeps = setTimeout(() => { sfx('tick'); beep('tick', 4); }, S.left - 5000); }
    if (S.ph === 'reveal') sfx('gong');
    if (S.ph === 'board') sfx('board');
    if (S.ph === 'final') { if (S.left > 2000) { sfx('drum'); this.beeps = setTimeout(() => sfx('fanfare'), Math.max(0, S.left - 900)); } else sfx('fanfare'); }
  }
  quiet() { clearTimeout(this.beeps); if (!this.pult) Sound.stop(); }
  /* --- көріністер --- */
  lobby() {
    const url = location.href.split('#')[0].split('?')[0] + '#/live/' + this.code + (this.print && '/' + this.print), q = qrPath(url);
    const qr = s('svg', { class: 'lv-qr', viewBox: `-3 -3 ${q.size + 6} ${q.size + 6}`, role: 'img', 'aria-label': 'QR ' + this.code }, s('path', { d: q.d }));
    const crowd = h('div', { cls: 'lv-crowd' }), head = h('h2', {});
    put(this.main, h('section', { cls: 'lv-door print' }, qr, h('div', {}, h('p', {}, t('lvScan')), h('strong', { cls: 'lv-code' }, spaced(this.code)), h('p', {}, t('lvOr')), h('p', { cls: 'lv-url' }, url.split('#')[0].replace(/^https?:\/\//, '')))), h('section', { cls: 'lv-hall' }, head, crowd));
    let before = null;
    this.live = X => {
      const n = X.people.length;
      head.textContent = n ? t('lvPlayers', n) : t('lvNobody'); this.crowd(crowd, X);
      if (before !== null && n > before && !this.pult) sfx('join');
      before = n;
    };
  }
  /** Тек өзгерген ойыншылар ғана қосылады не өшіріледі */
  crowd(box, X) {
    const want = new Map(X.people.map(p => [String(p[0]), p]));
    for (const e of [...box.children]) if (!want.has(e.dataset.no)) e.remove(); else want.delete(e.dataset.no);
    for (const p of X.people) { const e = want.has(String(p[0])) ? null : box.querySelector(`[data-no="${p[0]}"]`); e?.classList.toggle('off', !p[3]); }
    for (const p of want.values()) box.append(h('div', { cls: 'lv-guest', 'data-no': p[0] }, liveFace(p[2], p[1]), h('span', {}, p[1])));
  }
  count(S) { put(this.main, liveCount(S)); }
  read(S) { put(this.main, liveRead(S)); }
  ask(S) {
    const n = h('span', { cls: 'badge' }, '');
    const ask = h('div', { cls: 'ask print' }, liveTimer(S), h('div', { cls: 'q-text' }, rich(S.q.t)));
    put(this.main, h('div', { cls: 'game-row' }, h('strong', {}, t('question', S.i + 1, S.n)), progressRow(S.i, S.n), n), ask,
      h('div', { cls: 'answers' + (isTf(S.q) ? ' tf' : '') }, S.q.o.map((o, k) => h('div', { cls: 'ans', style: `--i:${k}` }, h('b', {}, optionMark(S.q, k)), rich(o)))));
    this.live = X => { n.textContent = t('lvAnswers', X.done, X.on); };
  }
  reveal(S) {
    const most = Math.max(1, ...S.bars);
    put(this.main, h('div', { cls: 'game-row' }, h('strong', {}, t('question', S.i + 1, S.n)), progressRow(S.i, S.n)),
      h('div', { cls: 'ask print small' }, h('div', { cls: 'q-text' }, rich(S.q.t)), S.ex && h('p', { cls: 'lv-ex' }, rich(S.ex))),
      h('div', { cls: 'answers' + (isTf(S.q) ? ' tf' : '') }, S.q.o.map((o, k) => h('div', { cls: 'ans ' + (k === S.key ? 'right' : 'sunk') }, h('b', {}, optionMark(S.q, k)), rich(o), h('span', { cls: 'lv-votes' }, String(S.bars[k])), h('i', { cls: 'lv-fill', style: `--w:${S.bars[k] / most}` })))));
  }
  board(S) {
    const rows = S.top.map((r, k) => { const e = rankRow(r, k + 1, r[4] ? '+' + r[4] : ''); if (r[6] > 1) e.querySelector('.lv-name').append(h('small', { cls: 'lv-fire' }, icon('fire', 18), String(r[6]))); return e; }), list = h('ol', { cls: 'lv-table wide' }, rows);
    put(this.main, h('section', { cls: 'lv-panel print' }, h('h1', {}, t('lvTable')), list));
    rows.forEach((e, k) => countUp(e.lastChild, S.top[k][3] - S.top[k][4], S.top[k][3], 250));
    if (calm() || !list.animate) return;
    const step = rows.length > 1 ? rows[1].offsetTop - rows[0].offsetTop : 0;
    rows.forEach((e, k) => { const from = (Math.min(S.top[k][5], 7) - 1 - k) * step; e.animate([{ transform: `translateY(${from}px)`, opacity: S.top[k][5] > 5 ? 0 : 1 }, { transform: 'none', opacity: 1 }], { duration: 750, delay: 250, fill: 'backwards', easing: 'cubic-bezier(.3,1.2,.4,1)' }); });
  }
  final(S) {
    const slow = S.left > 2000 && !this.pult && !calm(), pod = podium(S.top, slow), table = fullTable(S);
    if (slow) table.classList.add('later');
    put(this.main, h('section', { cls: 'lv-panel print final' }, h('h1', {}, t('lvFinal')), pod), table);
    if (slow) setTimeout(() => pod.isConnected && popPaper(pod, true), S.left - 700); else popPaper(pod, true);
  }
  /** «Тек сервер» режимі: сұрақтың қысқа көрінісі, кодтар және ойыншылар */
  desk(S) {
    const people = h('div', { cls: 'lv-people' }), head = h('h2', {}), now = h('p', { cls: 'lv-now' }), scr = h('p', { cls: 'hint' }), prog = h('p', { cls: 'hint' });
    put(this.main, 
      h('div', { cls: 'lv-codes' }, h('section', { cls: 'lv-pass print' }, h('p', {}, t('lvCode')), h('strong', {}, spaced(this.code))), h('section', { cls: 'lv-pass print alt' }, h('p', {}, t('lvScreenCode')), h('strong', {}, spaced(this.screen)), scr)),
      S.ph !== 'lobby' && h('section', { cls: 'panel' }, h('p', { cls: 'hint' }, t('question', S.i + 1, S.n)), S.q && h('div', { cls: 'lv-mini' }, rich(S.q.t)), S.ph === 'reveal' && h('p', { cls: 'ok-text' }, t('correctIs') + ' ', rich(S.q.o[S.key])), now, prog),
      h('section', { cls: 'panel' }, head, people));
    this.live = X => {
      head.textContent = X.people.length ? t('lvPlayers', X.people.length) : t('lvNobody');
      scr.textContent = t('lvScreenOn', X.screens || 0);
      now.textContent = S.ph === 'ask' ? t('lvAnswers', X.done, X.on) : S.hold ? t('paused') : { count: t('lvReady'), read: t('lvReading'), board: t('lvTable') }[S.ph] || '';
      this.persons(people, X);
    };
  }
  /** Жолдар қайта салынбайды, тек өзгерген жері жаңарады: батырма мен фокус орнында қалады */
  persons(box, X) {
    const rows = box.rows ||= new Map(), seen = new Set();
    for (const [no, name, ava, on, score, done] of X.people) {
      seen.add(no);
      let r = rows.get(no);
      if (!r) {
        const kick = h('button', { type: 'button', cls: 'control', title: t('lvKick'), 'aria-label': t('lvKick') + ': ' + name, onclick: () => {
          if (r.armed) return this.send('kick', no);
          r.armed = setTimeout(() => { r.armed = 0; kick.classList.remove('sure'); }, 3000); kick.classList.add('sure');
        } }, icon('close', 16));
        r = { tick: icon('tick', 16), score: h('small', {}), armed: 0 };
        r.el = h('div', { cls: 'lv-person' }, liveFace(ava, name), h('span', {}, name), r.tick, r.score, kick);
        rows.set(no, r); box.append(r.el);
      }
      r.el.classList.toggle('off', !on);
      r.tick.style.display = done && X.ph === 'ask' ? '' : 'none';
      if (r.score.textContent !== String(score)) r.score.textContent = String(score);
    }
    for (const [no, r] of rows) if (!seen.has(no)) { clearTimeout(r.armed); r.el.remove(); rows.delete(no); }
  }
  /* --- басқару --- */
  controls(X) {
    if (X.v !== this.barV) { this.barV = X.v; this.barAt = performance.now(); }
    const key = [X.ph, X.hold, X.on > 0].join();
    this.state.textContent = X.net ? [t('lvNet', ...X.net), X.awake && t('lvAsleep')].filter(Boolean).join(' · ') + (this.host ? '. ' + t('lvHidden') : '') : '';
    if (key === this.keyed) return;
    this.keyed = key;
    const run = RUN.includes(X.ph), go = X.ph === 'lobby' ? 'lvGo' : 'lvNext';
    const main = X.ph === 'final' ? btn([icon('replay', 18), t('lvAgain')], () => this.send('again')) : btn([icon(X.ph === 'lobby' ? 'play' : 'arrow', 18), t(go)], () => this.press('next'));
    if (X.ph === 'lobby') main.disabled = !X.on;
    this.bar.replaceChildren(main, ...(run ? [btn([icon(X.hold ? 'play' : 'pause', 18), t(X.hold ? 'lvPlay' : 'lvPause')], () => this.press('pause'), 'line')] : []), btn(t('lvSet'), () => this.settings(), 'line'), this.close());
  }
  /** Кезең енді ғана ауысса, екінші басу есептелмейді */
  press(cmd) { if (performance.now() - this.barAt > 450 || this.X.ph === 'lobby') this.send(cmd, this.X.v); }
  close() { return this.twice(t('lvEnd'), () => this.send('close'), 'line lv-off'); }
  twice(label, fn, cls) { const b = btn(label, () => { if (b.dataset.on) return fn(); b.dataset.on = 1; b.textContent = t('sure'); setTimeout(() => { delete b.dataset.on; b.textContent = label; }, 3500); }, cls); return b; }
  settings() {
    const X = this.X, sec = h('select', { onchange: () => this.send('set', { sec: Number(sec.value) }) }, LIVE_SEC.map(v => h('option', { value: v, selected: v === X.opt.sec }, t('sec', v))));
    const box = (label, on, name) => { const i = h('input', { type: 'checkbox', checked: on, onchange: () => this.send('set', { [name]: i.checked }) }); return h('label', { cls: 'check' }, i, t(label)); };
    const people = h('div', { cls: 'lv-people' }), run = RUN.includes(X.ph);
    const d = this.dialog = h('dialog', { cls: 'quick lv-set', 'aria-labelledby': 'lvSetT', onclose: () => { d.remove(); this.dialog = null; } },
      h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')), h('h2', { id: 'lvSetT' }, t('lvSet')),
      h('label', {}, t('lvTime'), sec), box('lvAuto', X.opt.auto, 'auto'), box('lvMix', X.opt.mix, 'mix'), box('lvShow', X.opt.show !== false, 'show'), box('lvLock', X.lock, 'lock'),
      this.screen && h('p', { cls: 'hint' }, t('lvScreenCode') + ': ', h('b', {}, spaced(this.screen))), people, run && this.twice(t('lvFinish'), () => { d.close(); this.send('finish'); }, 'line'));
    this.fill = x => this.persons(people, x);
    this.fill(X); this.box.append(d); d.showModal();
  }
}

/* ================= Сервер ================= */
async function hostPage(show, id, back) {
  const saved = sess.get(LIVE_KEY);
  if (back === 'go' && saved && Date.now() - saved.at < 36e5) return hostRun(show, saved);
  const { card, test } = await getTest(id);
  if (!test.questions.length) throw fail('live_few');
  document.title = t('live') + ' | ' + test.title;
  const opt = { sec: 20, auto: true, mix: true, show: true }; let both = true, probe = null;
  const go = btn([icon('play', 18), t('lvStart')], async () => {
    go.disabled = true; go.replaceChildren(t('lvOpening')); err.textContent = '';
    try { await hostRun(show, { id, both, ver: card.updated, cap: probe.cap, key: null, code: digits(6), screen: digits(8), arena: { title: test.title, Q: test.questions, opt, lock: false, ph: 'lobby', i: -1, order: [], next: 1, game: b64(bytes(12)), players: [] } }); }
    catch (e) { if (!e.code) console.error(e); err.textContent = errText(e); go.disabled = false; go.replaceChildren(icon('play', 18), t('lvStart')); }
  }, 'big');
  go.disabled = true;
  const err = h('p', { cls: 'err', role: 'alert' }), check = h('div', { cls: 'lv-check', role: 'status' }, h('p', {}, t('lvChecking')));
  const sec = h('select', { onchange: () => { opt.sec = Number(sec.value); } }, LIVE_SEC.map(v => h('option', { value: v, selected: v === opt.sec }, t('sec', v))));
  const flag = (label, name) => { const i = h('input', { type: 'checkbox', checked: opt[name], onchange: () => { opt[name] = i.checked; } }); return h('label', { cls: 'check' }, i, t(label)); };
  const way = (on, title, text, glyph) => { const b = h('button', { type: 'button', cls: 'lv-way', 'aria-pressed': String(both === on), onclick: () => { both = on; for (const e of b.parentNode.children) e.setAttribute('aria-pressed', String(e === b)); } }, icon(glyph, 30), h('strong', {}, t(title)), h('span', {}, t(text))); return b; };
  if (!await show(h('div', { cls: 'wrap page lv-setup' }, link([icon('back', 17), rich(test.title)], 'test/' + id, 'back'), h('h1', {}, t('live')),
    saved && Date.now() - saved.at < 36e5 && h('div', { cls: 'panel lv-saved' }, h('p', {}, t('lvBack') + ': ', h('b', {}, saved.arena.title)), link(t('lvResume'), `host/${saved.id}/go`, 'sm')),
    h('h2', {}, t('lvHow')), h('div', { cls: 'lv-ways' }, way(true, 'lvBoth', 'lvBothP', 'fullscreen'), way(false, 'lvOnly', 'lvOnlyP', 'list')),
    h('div', { cls: 'panel lv-opts' }, h('label', {}, t('lvTime'), sec), flag('lvAuto', 'auto'), flag('lvMix', 'mix'), flag('lvShow', 'show')),
    h('div', { cls: 'lv-launch' }, go, check), err, !user && h('p', { cls: 'hint' }, t('lvGuestHost'))))) return;
  probe = await probeDevice().catch(e => { console.error(e); return { ok: false }; });
  check.replaceChildren(h('p', { cls: probe.ok ? 'ok-text' : 'err' }, icon(probe.ok ? 'tick' : 'close', 16), ' ', probe.ok ? t('lvCan', probe.cap) : t('lvCant')),
    h('p', { cls: 'hint' }, ['base', 'load', 'rtc', 'relay', 'awake'].map(k => h('span', { cls: probe[k] || (k === 'load' && probe.base) ? '' : 'no' }, t('lvC_' + k, probe[k] || '–')))));
  go.disabled = !probe.ok;
}

async function hostRun(show, d) {
  const clock = new Clock(), awake = new Awake(), screens = new Set(), seats = new Map();
  const box = h('div', { cls: 'play live' });
  let stage, paying, closing = false, later = 0, saver = 0;
  const net = () => { let a = 0, b = 0; for (const p of hub.pipes.values()) if (p.member) p.direct ? a++ : b++; return [a, b]; };
  /** Экрандарға арналған хабар жиналып, секундына 5 реттен көп кетпейді */
  const extra = () => { later ||= clock.after(200, () => { later = 0; pushExtra(); }); };
  const pushExtra = () => { const X = { ...arena.extra(), net: net(), screens: screens.size, awake: !!awake.ok, code: d.code, screen: d.screen, print: hub.print }; stage?.extra(X); if (screens.size) hub.cast({ t: 'x', x: X }, 's'); };
  const save = () => { saver ||= clock.after(400, () => { saver = 0; if (!closing) sess.set(LIVE_KEY, { ...d, at: Date.now(), arena: arena.dump() }); }); };
  const packS = role => ({ t: 's', v: arena.v, s: arena.view(role === 'p' && arena.opt.show === false) });
  const me = p => { p.rev++; seats.get(p.no)?.send({ t: 'p', v: arena.v, p: arena.mine(p) }); };
  const cast = () => {
    // Жеке нәтиже алдымен кетеді, сонда ойыншы екеуін бірге көреді
    if (arena.ph !== 'count') for (const p of arena.list) me(p);
    const m = packS('s'); hub.cast(m, 's'); hub.cast(packS('p'), 'p'); stage?.shared(m.s);
  };
  const arena = new Arena({ title: d.arena.title, questions: d.arena.Q, opt: { ...d.arena.opt }, clock, cap: d.cap, out: { cast, me, extra, save, final: () => { paying = pay(); } } });
  const say = (pipe, why) => { pipe.send({ t: 'no', why }); clock.after(600, () => hub.drop(pipe)); };
  /** Ойын соңында бір-ақ сұраныс: тиын да, әр ойыншының жауаптар тарихы да бірге кетеді */
  async function pay() {
    const table = arena.table, real = table.filter(p => p.tries > 0), game = arena.game, n = arena.i + 1;
    if (arena.paid === game) return;
    const tell = (p, coin) => { p.coin = coin; if (arena.game === game) me(p); };
    const none = !token ? 'host' : real.length < LIVE_MIN ? 'few' : n < 4 ? 'short' : '';
    for (const p of table) tell(p, { why: none || (p.uid ? 'wait' : 'login') });
    if (!token) return;
    // Аккаунты әлі тексеріліп жатқандарға аз уақыт береміз
    if (real.some(p => !p.uid && p.on)) { hub.cast({ t: 'who' }, 'p'); await new Promise(r => setTimeout(r, 2500)); if (arena.game !== game) return; }
    const list = real.filter(p => p.uid && p.pass);
    if (!list.length) return;
    for (let k = 0; k < 3 && !(closing && k); k++) {
      try {
        const { given, saved } = await api('liveReward', { game, test: d.id, version: d.ver, title: d.arena.title, players: real.length, total: n,
          list: list.map(p => [p.uid, p.pass, p.place, p.score, p.right, p.log.map(x => x.join(':')).join(',')]) }, true);
        arena.paid = game;
        for (const p of list) { const g = given[p.uid]; if (saved && g) p.hist = game; tell(p, none ? { why: none } : g ? { got: g[0], sum: g[1], why: g[0] ? '' : p.score ? 'full' : 'none' } : { why: 'none' }); }
        return save();
      } catch (e) { if (!['net', 'busy', 'server'].includes(e.code)) break; await new Promise(r => setTimeout(r, 2500 * (k + 1))); }
    }
    for (const p of list) tell(p, { why: none || 'err' });
  }
  const command = (c, x) => {
    if (closing) return;
    if (c === 'close') return shut();
    if (c === 'kick') { const p = arena.kick(x); if (p) { const s = seats.get(p.no); seats.delete(p.no); save(); if (s) say(s, 'kicked'); } return; }
    arena.command(c, x);
  };
  const hub = new Hub([{ code: d.code, role: 'p' }, { code: d.screen, role: 's' }], {
    net: extra,
    /** Әр 4 секунд сайын ойыншы қай күйді көріп тұрғанын айтады. Хабар жолда жоғалса, қайта жіберіледі */
    sync(pipe, x) {
      if (pipe.role === 's') { if (x.v !== arena.v) { pushExtra(); pipe.send(packS('s')); } return; }
      const p = pipe.player;
      if (x.v !== arena.v || x.r !== p.rev) { pipe.send({ t: 'p', v: arena.v, p: arena.mine(p) }); if (x.v !== arena.v) pipe.send(packS('p')); }
    },
    away(pipe) { if (pipe.player && seats.get(pipe.player.no) === pipe) arena.left(pipe.player); extra(); },
    back(pipe) { if (pipe.player && seats.get(pipe.player.no) === pipe) arena.back(pipe.player); extra(); },
    gone(pipe, left) { screens.delete(pipe); if (pipe.player && seats.get(pipe.player.no) === pipe) { seats.delete(pipe.player.no); arena.left(pipe.player, left); } extra(); },
    msg(pipe, m) {
      if (pipe.role === 's') {
        if (m.t === 'join' && !pipe.member) { if (screens.size >= 4) return say(pipe, 'full'); pipe.member = true; screens.add(pipe); pushExtra(); pipe.send(packS('s')); }
        else if (m.t === 'c' && pipe.member) command(m.c, m.x);
        return;
      }
      if (m.t === 'join' && !pipe.member) {
        const p = arena.join(m);
        if (typeof p === 'string') return say(pipe, p);
        const old = seats.get(p.no); seats.set(p.no, pipe);
        pipe.member = true; pipe.player = p;
        if (old) say(old, 'elsewhere');
        pipe.send({ t: 'p', v: arena.v, p: arena.mine(p) }); pipe.send(packS('p'));
      } else if (m.t === 'a' && pipe.player) arena.answer(pipe.player, m);
      else if (m.t === 'id' && pipe.player) arena.badge(pipe.player, m);
    }
  }, clock, d.cap, d.key);
  const free = () => { awake.stop(); clock.stop(); removeEventListener('beforeunload', ask); };
  const ask = e => e.preventDefault();
  async function shut() {
    // Ойын ортасында жабылса да, берілген жауаптар тарихта қалады
    clock.clear(arena.timer);
    if (RUN.includes(arena.ph) && arena.list.some(p => p.log?.length)) { arena.rank(); if (arena.ph === 'read' || arena.ph === 'ask') arena.i--; paying = pay(); }
    closing = true; sess.del(LIVE_KEY); stage?.quiet();
    box.querySelector('dialog')?.close();
    const last = arena.ph === 'final' ? arena.view() : null;
    stopGame = null;
    // Есептеліп жатқан тиынның жауабын аз ғана күтеміз
    await Promise.race([paying, new Promise(r => setTimeout(r, 6000))]);
    await hub.close(true); free();
    if (!box.isConnected) return;
    setPlaying(false); toast(t('lvBye'));
    if (last) box.replaceChildren(h('div', { cls: 'lv-main ph-final' }, h('section', { cls: 'lv-panel print final' }, h('h1', {}, t('lvFinal')), podium(last.top)), fullTable(last)), h('div', { cls: 'lv-bar' }, link(t('lvHome'), ''))); else go('test/' + d.id);
  }
  try { await hub.open(); } catch (e) { hub.close(); free(); throw e; }
  d.key = { jwk: hub.pair.jwk, pub: hub.pair.pub };
  if (d.arena.ph !== 'lobby' || d.arena.players.length) arena.revive(d.arena);
  if (!await show(box) || !box.isConnected) { hub.close(); free(); return; }
  setPlaying(true); scrollTo(0, 0);
  addEventListener('beforeunload', ask);
  // Беттен кетсе, байланыс жабылады, бірақ эфирге осы қойындыда оралуға болады
  stopGame = () => { if (closing) return; closing = true; stage?.quiet(); sess.set(LIVE_KEY, { ...d, at: Date.now(), arena: arena.dump() }); hub.close(); free(); };
  stage = new Stage(box, command, { pult: !d.both, host: true }); stage.setCode(d.code, d.screen, hub.print);
  stage.shared(arena.view()); pushExtra(); save();
  if (arena.ph === 'final') paying = pay();
}

/* ================= Ойыншы ================= */
/** Қатар екі рет басу керек: байқаусызда шығып кетпейді */
function leaveBtn() {
  const b = control('quit', t('lvLeave'), () => { if (b.classList.contains('sure')) return go(''); b.classList.add('sure'); toast(t('sure'), true); setTimeout(() => b.classList.remove('sure'), 3000); });
  return b;
}
class Seat {
  constructor(box, link, code) { Object.assign(this, { box, link, code, S: null, P: null, v: -1, rev: -1, seen: -1 }); this.main = h('div', { cls: 'lv-main' }); this.note = h('div', { cls: 'lv-lost', role: 'status', hidden: true }, loader(), t('lvConnecting')); this.head = h('header', { cls: 'lv-me' }); this.exit = leaveBtn(); this.voice = soundButton('oina_phone_sound'); Sound.use('oina_phone_sound'); box.replaceChildren(this.head, this.main, this.note); }
  lost(on) { this.note.hidden = !on; }
  /** Екі жолмен келген хабарлардың реті ауысуы мүмкін, сондықтан ескісі қабылданбайды */
  mine(P, v) {
    if (P.rev <= this.rev) return;
    this.P = P; this.rev = P.rev; this.header();
    if (this.v === v) { const late = this.seen !== v; this.seen = v; this.draw(late); } else this.next = v;
  }
  shared(S, v) {
    if (v <= this.v) return;
    this.S = S; this.v = v; this.at = performance.now(); if (this.next === v) this.seen = v;
    if (S.ph !== 'ask') this.sent = null;
    this.draw(true);
    if (this.sent && !S.hold) this.push();
  }
  get acked() { const m = this.sent; return !m || (this.P.i === m.q && this.P.o !== null); }
  header() { const P = this.P; put(this.head, liveFace(P.ava, P.name), h('strong', {}, P.name), P.place > 0 && h('span', { cls: 'badge' }, t('lvPlace', P.place)), h('span', { cls: 'badge score' }, icon('star', 17), String(P.score)), this.voice, this.exit); }
  /** fresh: жаңа кезең. Әйтпесе сол кезеңнің ішіндегі жаңарту ғана */
  draw(fresh) {
    const { S, P } = this;
    if (!S || !P) return;
    if (S.ph === 'ask' && this.buttons && this.drawn === this.v) return this.mark(P.o);
    if (!fresh && ['count', 'read', 'board'].includes(S.ph)) return;
    this.buttons = null; this.drawn = this.v;
    this.main.className = 'lv-main seat ph-' + S.ph;
    put(this.main, this[S.ph](S, P));
    if (S.hold) this.main.append(h('div', { cls: 'lv-hold' }, icon('pause', 30), t('paused')));
  }
  lobby(S, P) { return h('section', { cls: 'lv-panel print' }, liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvIn')), h('p', {}, t('lvWait'))); }
  count(S) { return liveCount(S); }
  read(S) { return liveRead(S); }
  ask(S, P) {
    this.buttons = S.q.o.map((o, k) => h('button', { type: 'button', cls: 'ans' + (S.q.hide ? ' bare' : ''), 'aria-label': S.q.hide ? t('opt', k + 1) : null, onclick: () => this.pick(k) }, h('b', {}, optionMark(S.q, k)), S.q.hide ? null : rich(o)));
    this.say = h('p', { cls: 'lv-say', role: 'status' });
    queueMicrotask(() => this.mark(P.i === S.i && P.o !== null ? P.o : this.sent?.q === S.i ? this.sent.o : null));
    return [h('div', { cls: 'ask print' }, liveTimer(S), h('div', { cls: 'q-text' }, S.q.hide ? t('lvLook') : rich(S.q.t))), h('div', { cls: 'answers' + (isTf(S.q) ? ' tf' : '') }, this.buttons), this.say];
  }
  pick(o) {
    if (this.sent?.q === this.S.i || this.S.hold) return;
    const used = this.S.sec * 1000 - this.S.left + performance.now() - this.at;
    this.sent = { t: 'a', q: this.S.i, o, e: Math.round(used) };
    navigator.vibrate?.(15); sfx('tap');
    this.mark(o); this.push();
  }
  /** Сервер растағанша жауап қайта жіберіледі */
  push() {
    const m = this.sent;
    if (this.acked || this.S.ph !== 'ask' || this.S.i !== m.q || this.S.hold) return;
    clearTimeout(this.retry);
    this.link.send(m); this.retry = setTimeout(() => this.sent === m && this.push(), 1200);
  }
  mark(o) {
    if (o === null || !this.buttons) return;
    this.buttons.forEach((b, k) => { b.disabled = true; b.classList.toggle('mine', k === o); b.classList.toggle('sunk', k !== o); });
    this.say.textContent = t(this.acked ? 'lvSent' : 'lvSending');
  }
  reveal(S, P) {
    if (!P.place) return this.early(P);
    const fresh = P.i === S.i && 'ok' in P, ok = fresh && P.ok, none = !fresh || P.o < 0, sum = h('p', { cls: 'lv-gain' });
    const parts = ok && h('ul', { cls: 'lv-parts' }, h('li', {}, icon('tick', 18), t('lvPart'), h('b', {}, '500')), h('li', {}, icon('bolt', 18), t('lvSpeed'), h('b', {}, '+' + P.speed)), P.bonus > 0 && h('li', { cls: 'hot' }, icon('fire', 18), t('lvStreak', P.streak), h('b', {}, '+' + P.bonus)));
    const panel = h('section', { cls: 'lv-panel print ' + (ok ? 'good' : 'bad') }, icon(ok ? 'tick' : 'close', 54), h('h1', {}, t(none ? 'lvLate' : ok ? 'lvGood' : 'lvBad')), ok ? [sum, parts] : h('p', {}, t('correctIs') + ' ', h('b', {}, S.q.hide && !isTf(S.q) ? LETTERS[S.key] + '. ' : '', rich(S.q.o[S.key]))),
      S.ex && h('p', { cls: 'lv-ex' }, rich(S.ex)), h('p', { cls: 'lv-rank' }, t('lvPlace', P.place), P.up && h('small', {}, P.up[1] > 0 ? t('lvBehind', P.up[0], P.up[1]) : t('lvEqual', P.up[0]))));
    if (ok) countUp(sum, 0, P.add, 0, 600);
    if (this.told !== S.i) { this.told = S.i; sfx(ok ? 'good' : 'bad'); if (ok) queueMicrotask(() => popPaper(panel)); navigator.vibrate?.(ok ? [20, 40, 20] : 60); }
    return panel;
  }
  /** Ойын ортасында қосылған адам әлі кестеде жоқ */
  early(P) { return h('section', { cls: 'lv-panel print' }, liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvIn')), h('p', {}, t('lvSoon'))); }
  board(S, P) { if (!P.place) return this.early(P); return h('section', { cls: 'lv-panel print' }, h('h1', {}, t('lvPlace', P.place)), h('p', {}, t('lvOf', P.of)), h('ol', { cls: 'lv-table' }, S.top.map((r, k) => rankRow(r, k + 1, r[4] ? '+' + r[4] : '', r[0] === P.no)))); }
  coin(P) {
    const c = P.coin; if (!c) return null;
    if (c.got) { if (user && this.paid !== c.sum) { this.paid = c.sum; change(() => keepUser({ coins: c.sum })); } return h('div', { cls: 'won' }, coin(), h('strong', {}, t('lvCoin', c.got)), h('span', {}, t('balance', c.sum))); }
    return h('p', { cls: 'hint' }, t('lvCoin_' + (['wait', 'few', 'login', 'host', 'full', 'short', 'err'].includes(c.why) ? c.why : 'none')));
  }
  final(S, P) {
    // Экрандағы барабан біткенше телефон нәтижені алдын ала айтып қоймайды
    const wait = S.left - (performance.now() - this.at);
    if (wait > 300) {
      clearTimeout(this.drum); this.drum = setTimeout(() => { if (this.S === S && this.main.isConnected) this.draw(true); }, wait);
      return h('section', { cls: 'lv-panel print' }, h('h1', {}, t('lvDrum')), loader());
    }
    if (!P.place) return [this.early(P), fullTable(S, P.no)];
    const panel = h('section', { cls: 'lv-panel print final' }, h('p', {}, t('lvFinal')), liveFace(P.ava, P.name, 'huge'), h('h1', {}, t('lvPlace', P.place)), h('p', {}, t('lvScore', P.score) + ' · ' + t('lvRight', P.right, S.n)), this.coin(P), P.hist && (this.kept ||= (staleAll(), 1)) && link([icon('history', 18), t('fixMist')], 'history/' + P.hist, 'line'));
    if (!this.cheer) { this.cheer = true; sfx('fanfare'); if (P.place <= 3) queueMicrotask(() => popPaper(panel, true)); }
    return [panel, fullTable(S, P.no)];
  }
}

/* ================= Қосылу ================= */
const codeInput = props => h('input', { cls: 'lv-input', inputmode: 'numeric', autocomplete: 'off', maxlength: 11, placeholder: '000 000', 'aria-label': t('lvCode'), oninput: e => { const v = e.target.value.replace(/\D/g, '').slice(0, 8); e.target.value = v.replace(v.length > 6 ? /(\d{4})(?=\d)/ : /(\d{3})(?=\d)/, '$1 '); }, ...props });
async function livePage(show, code = '', print = '') {
  document.title = t('live') + ' | Ойна';
  code = code.replace(/\D/g, '');
  if (code.length === 8) return beScreen(show, code);
  if (code.length === 6) return bePlayer(show, code, /^[\w-]{8}$/.test(print) ? print : '');
  const saved = sess.get(LIVE_KEY), i = codeInput({ required: true, value: code }), err = h('p', { cls: 'err', role: 'alert' });
  const old = saved && Date.now() - saved.at < 36e5 && h('div', { cls: 'panel lv-saved' }, h('p', {}, t('lvBack') + ': ', h('b', {}, saved.arena.title)), h('div', { cls: 'row' }, link(t('lvResume'), `host/${saved.id}/go`, 'sm'), btn(t('lvDrop'), () => { sess.del(LIVE_KEY); old.remove(); }, 'line sm')));
  await show(h('div', { cls: 'wrap page' }, old || null, h('div', { cls: 'auth lv-join' }, h('div', { cls: 'auth-art print' }, figure()), h('form', { cls: 'form', onsubmit: e => { e.preventDefault(); const v = i.value.replace(/\D/g, ''); if (v.length !== 6 && v.length !== 8) { err.textContent = t('e_live_code'); return; } go('live/' + v); } },
    h('h1', {}, t('lvJoinT')), h('p', {}, t('lvJoinP')), i, err, h('button', { cls: 'btn big' }, t('lvJoin')), h('p', { cls: 'hint' }, t('lvScreenHint'))))));
  i.focus({ preventScroll: true });
}
function endPage(box, title, text, more) { box.replaceChildren(h('div', { cls: 'lv-main' }, h('section', { cls: 'lv-panel print' }, h('h1', {}, title), text && h('p', {}, text), h('div', { cls: 'row' }, more, link(t('lvHome'), '', 'line'))))); }
/** Байланыс пен ұйықтамауды бірге ашып-жабады. Беттен кеткенде бәрі тазарады */
function attach(code, on, pin, patient) {
  const awake = new Awake(), link = new Link(code, on, pin, patient);
  let hid = 0;
  const see = e => { if (document.hidden) hid = Date.now(); else if (e.type !== 'visibilitychange' || Date.now() - hid > 1500) link.wake(); };
  const all = f => { f(document, 'visibilitychange'); f(window, 'online'); f(window, 'pageshow'); };
  all((x, n) => x.addEventListener(n, see));
  const off = say => { all((x, n) => x.removeEventListener(n, see)); awake.stop(); link.close(say); };
  return { link, off };
}

async function beScreen(show, code) {
  const box = h('div', { cls: 'play live' }, h('div', { cls: 'lv-main' }, h('p', { cls: 'lv-find', role: 'status' }, loader(), t('lvFinding'))));
  if (!await show(box)) return;
  setPlaying(true);
  let stage, v = -1, conn, timer;
  const over = (title, text) => { clearTimeout(timer); stage?.quiet(); conn.off(); stopGame = null; if (box.isConnected) { setPlaying(false); endPage(box, title, text); } };
  conn = attach(code, {
    state: () => ({ v }),
    open() { box.classList.remove('cut'); conn.link.send({ t: 'join' }); },
    down() { box.classList.add('cut'); },
    fail(c) { over(t(I18N['e_' + c] ? 'e_' + c : 'e_net')); },
    msg(m) {
      if (m.t === 'x') { stage ||= new Stage(box, (c, x) => conn.link.send({ t: 'c', c, x }), {}); if (stage.code !== m.x.code) { stage.setCode(m.x.code, m.x.screen, m.x.print); toast(t('lvBecame'), true); } if (stage.S) stage.extra(m.x); else stage.X = m.x; }
      else if (m.t === 's' && stage && m.v > v) { v = m.v; stage.shared(m.s); }
      else if (m.t === 'no') over(t(I18N['e_' + m.why] ? 'e_' + m.why : 'e_net'));
      else if (m.t === 'bye') { const S = stage?.S; over(t('lvBye'), t('lvByeP')); if (S?.ph === 'final') box.firstChild.append(fullTable(S)); }
    }
  });
  stopGame = () => { clearTimeout(timer); stage?.quiet(); conn.off(true); };
}

async function bePlayer(show, code, print) {
  const kept = seatBox.get(), mine = kept?.code === code ? kept : null;
  let me = mine?.me || null, secret = mine?.s || b64(bytes(18)), up = false, seat = null, conn;
  const box = h('div', { cls: 'play live phone' });
  const status = h('p', { cls: 'hint lv-find', role: 'status' }, t('lvFinding'));
  const name = h('input', { required: true, minlength: 2, maxlength: 24, value: user?.name.slice(0, 24) || '', autocomplete: 'nickname', 'aria-label': t('name') });
  let ava = user?.avatar || '';
  const free = AVATARS.filter(a => !a[2] || user?.owned?.includes(a[0]));
  if (!ava) ava = free[Math.floor(Math.random() * free.length)][0];
  const picks = h('div', { cls: 'lv-picks', role: 'group', 'aria-label': t('lvPick') }, free.map(a => h('button', { type: 'button', 'aria-label': a[1], 'aria-pressed': String(a[0] === ava), onclick: e => { ava = a[0]; for (const b of picks.children) b.setAttribute('aria-pressed', String(b === e.currentTarget)); } }, liveFace(a[0], a[1]))));
  const keep = () => seatBox.set({ code, s: secret, me, pin: conn?.link.pin || print || mine?.pin || '' });
  const enter = h('button', { cls: 'btn big' }, t('lvEnter'));
  const form = h('form', { cls: 'form', onsubmit: e => { e.preventDefault(); const n = name.value.trim(); if (n.length < 2) return; me = { name: n, ava }; enter.disabled = true; enter.textContent = t('wait'); keep(); if (up) join(); } },
    h('p', { cls: 'hint' }, t('lvCode') + ': ' + spaced(code)), h('h1', {}, t('lvWho')), name, h('p', {}, t('lvPick')), picks, enter, status, h('p', { cls: 'hint' }, user ? t('lvAs', user.name) : [t('lvGuest') + ' ', h('a', { href: '#/login', onclick: () => { afterLogin = 'live/' + code + (print && '/' + print); } }, t('enter'))]));
  const wait = h('div', { cls: 'lv-main' }, h('p', { cls: 'lv-find' }, loader(), t('lvFinding')), h('div', { cls: 'row lv-bar' }, link(t('lvLeave'), '', 'line')));
  box.append(me ? wait : h('div', { cls: 'lv-main' }, form));
  if (!await show(box)) return;
  setPlaying(true);
  const badge = () => user?.pass ? { id: user.id, pass: user.pass } : {};
  const join = () => { keep(); conn.link.send({ t: 'join', s: secret, name: me.name, ava: me.ava, ...badge() }); };
  // Аккаунт ойынға кірген соң тексеріліп бітсе, рұқсатты кейін жібереміз
  onUser = () => { if (seat && user?.pass) conn.link.send({ t: 'id', ...badge() }); };
  const over = (title, text, again, hold) => {
    conn.off(); clearTimeout(seat?.drum); clearTimeout(seat?.retry); stopGame = onUser = null; if (!again && !hold) seatBox.del();
    if (!box.isConnected) return;
    setPlaying(false); drawTop(); endPage(box, title, text, again && btn(t('retry'), () => go('live/' + code + (print && '/' + print))));
  };
  conn = attach(code, {
    state: () => seat ? { v: seat.v, r: seat.rev } : {},
    open() { up = true; status.textContent = ''; seat?.lost(false); if (me) join(); },
    down() { up = false; seat?.lost(true); },
    fail(c) { over(t(I18N['e_' + c] ? 'e_' + c : 'e_net'), '', c === 'net' || c === 'lost' || !!mine); },
    msg(m) {
      if (m.t === 'p') { if (!seat) { seat = new Seat(box, conn.link, code); $app.focus({ preventScroll: true }); scrollTo(0, 0); } seat.mine(m.p, m.v); }
      else if (m.t === 's' && seat) seat.shared(m.s, m.v);
      else if (m.t === 'who') onUser?.();
      else if (m.t === 'no') over(t(I18N['e_' + m.why] ? 'e_' + m.why : 'e_net'), '', m.why === 'full', m.why === 'kicked');
      else if (m.t === 'bye') {
        const { S, P } = seat || {};
        over(t('lvBye'), t('lvByeP'));
        if (S?.ph === 'final' && box.isConnected) { S.left = 0; put(box, h('div', { cls: 'lv-main seat ph-final' }, seat.final(S, P), h('div', { cls: 'row lv-bar' }, link(t('lvHome'), '')))); }
      }
    }
  }, print || mine?.pin || '', !!me);
  stopGame = () => { onUser = null; conn.off(true); };
}
