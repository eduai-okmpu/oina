'use strict';
const NS = 'http://www.w3.org/2000/svg';
function s(tag, a, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, a[k]);
  e.append(...kids); return e;
}
const BALLS = ['#4263dd','#499889','#d4834a','#9381c2'], DARK = ['#2e46a6','#2b7567','#ab6230','#615191'];
const PIT = '#eef0f4', EDGE = '#e1e5eb';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
const glyphs = {
 diagonal:'M5 19 19 5M6 5h13v13',down:'M12 3v17m-7-7 7 7 7-7',
 quiz:'M20.5 13a8.5 8.5 0 1 1-17 0 8.5 8.5 0 0 1 17 0ZM10 1.5h4m-2 0v3m6.5 2.8 2-2M12 13l3-4',
 pairs:'M3 5h8v12H3zM14 7h7v12h-7zM6 2h8v2M17 4h2',
 race:'M5 22V3M5 4c6-5 9 5 16 0v10c-7 5-10-5-16 0',
 spark:'M11 4c0 5-3 8-9 9 6 1 9 4 9 9 1-5 4-8 9-9-5-1-8-4-9-9ZM19 1v6m-3-3h6',
 pen:'M4 15 17 2l5 5L9 20l-6 1zM14 5l5 5M13 21h9',
 file:'M5 21V3h9l5 5v13zM14 3v6h5M9 13h6M9 17h4',
 home:'M3 10l9-7 9 7v9a2 2 0 0 1-2 2h-5v-7h-4v7H5a2 2 0 0 1-2-2z',
 grid:'M4 3h5a1 1 0 0 1 1 1v6H3V4a1 1 0 0 1 1-1zm10 0h6a1 1 0 0 1 1 1v6h-7zM3 14h7v7H4a1 1 0 0 1-1-1zm11 0h7v6a1 1 0 0 1-1 1h-6z',
 bookmark:'M5 5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v16l-7-4.5L5 21Z',
 plus:'M5 12h14M12 5v14', play:'M6 4.5Q6 2.5 8 3.5L21 11Q22.5 12 21 13L8 20.5Q6 21.5 6 19.5Z',
 arrow:'M4 12h16m-7-7 7 7-7 7', back:'M20 12H4m7-7-7 7 7 7',
 search:'M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zM16 16l5 5',
 user:'M16 7.5a4 4 0 1 1-8 0 4 4 0 0 1 8 0zM4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2',
 folder:'M2 6a2 2 0 0 1 2-2h6l3 3h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2z',
 history:'M3 5v5h5M3 10a9 9 0 1 1 1 7m8-10v5l3 2',
 cap:'M1 9l11-5 11 5-11 5zM5 11v6q7 5 14 0v-6m3-1v6',
 list:'M9 6h12M9 12h12M9 18h12M3 6h1M3 12h1M3 18h1',
 sound:'M4 9v6h4l5 4V5L8 9zM16.5 9a4.5 4.5 0 0 1 0 6M19 6.5a8 8 0 0 1 0 11',
 mute:'M4 9v6h4l5 4V5L8 9zM17 9.5l5 5m0-5-5 5',
 fire:'M12 3c1 4 5 5.5 5 10.500a5 5 0 0 1-10 0c0-2 1-3.500 2-4.500 0 1.500 .7 2.500 1.700 3C10.500 9 10.500 6 12 3z',
 signal:'M12 12h.01M8.5 15.5a5 5 0 0 1 0-7m7 0a5 5 0 0 1 0 7M5.5 18.5a9 9 0 0 1 0-13m13 0a9 9 0 0 1 0 13',
 up:'M12 21V4m-7 7 7-7 7 7',minus:'M5 12h14',
 cross:'M3 9h18v6H3zM9 3h6v18H9z',cards:'M8 3h12v14H8zM8 7H4v14h12v-4',
 multi:'M3 5h7v7H3zM5 8.500l1.500 1.500L9 7M14 7h7M3 15h7v7H3zM5 18.500l1.500 1.500L9 17M14 18h7',type:'M3 6h18v12H3zM7 9.500v5M5.500 9.500h3M12 14.500h6',order:'M4 6h3M4 12h3M4 18h3M10 6h11M10 12h8M10 18h5',sort:'M3 4h7v7H3zM14 4h7v7h-7zM3 15h18v5H3z',poll:'M4 20V10h4v10zM10 20V4h4v16zM16 20v-7h4v7z',media:'M3 5h18v14H3zM3 16l5-5 4 4 3-3 6 5M16 9h.01',tag:'M3 12V4h8l10 10-8 8zM7.500 8h.01',
 team:'M8 11a3.500 3.500 0 1 0 0-7 3.500 3.500 0 0 0 0 7zM2 20a6 6 0 0 1 12 0M16 11a3 3 0 1 0-1-5.800M17 14a5 5 0 0 1 5 6',half:'M12 3a9 9 0 1 0 0 18zM12 3a9 9 0 0 1 0 18',double:'M4 7l5 10M9 7 4 17M13 9.500c0-3.500 6-3.500 6 0 0 3-6 4-6 7.500h6',form:'M5 3h14v18H5zM9 8h6M9 12h6M9 16h3',medal:'M12 21a6 6 0 1 0 0-12 6 6 0 0 0 0 12zM8.500 10 5 3h5l2 4 2-4h5l-3.500 7',calendar:'M4 5h16v16H4zM4 10h16M8 3v4M16 3v4',copy:'M8 8h12v13H8zM16 8V3H4v13h4',undo:'M9 14 4 9l5-5M4 9h11a5.500 5.500 0 0 1 0 11h-4',dice:'M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4zM8.5 8.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M15.5 8.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M12 12m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M8.5 15.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0M15.5 15.5m-1 0a1 1 0 1 0 2 0a1 1 0 1 0-2 0',smile:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0zM8 14c2 3.500 6 3.500 8 0M9 9h.01M15 9h.01',speak:'M4 9v6h4l5 4V5L8 9z M17 8a6 6 0 0 1 0 8',flip:'M4 12a8 8 0 0 1 14-5l2 2m0-5v5h-5M20 12a8 8 0 0 1-14 5l-2-2m0 5v-5h5',
 server:'M4 4h16v6H4zM4 14h16v6H4zM7.500 7h.01M7.500 17h.01M11 7h6M11 17h6',
 plane:'M2.500 11.500 21.500 3 15 21l-4-7.500zM11 13.500 21.500 3',
 shield:'M12 2.5l8 3v6c0 5-3.4 8.4-8 10-4.6-1.6-8-5-8-10v-6zM8.5 12l2.5 2.5 4.5-5',
 key:'M15 9.5a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0zM13.5 13.5 21 21M18 18l2.5-2.5',
 dots:'M5 12h.01M12 12h.01M19 12h.01',
 close:'M5 5l14 14M19 5 5 19', menu:'M3 6h18M3 12h18M3 18h18'
};
function icon(key, size=20) {
  return s('svg', {class:'icon',width:size,height:size,viewBox:'0 0 24 24','aria-hidden':true,
    stroke:'currentColor','stroke-width':1.7,'stroke-linejoin':'round','stroke-linecap':'round',
    fill:key==='play'?'currentColor':'none'}, s('path',{d:glyphs[key]}));
}
function modeArt(key) {
  if (['quiz','pairs','race','cross','cards','calendar','form'].includes(key)) {
    return h('img',{cls:'cutout',alt:'',draggable:'false',src:'assets/'+key+'.webp'});
  }
  const snip={file:'folder',pen:'hand',key:'lock',user:'passport'}[key];
  if (snip) return artPic(snip,'cutout');
  const glyph=icon(key,30);
  glyph.classList.add('symbol');
  return glyph;
}
function cover(subject,id) {
  const key=({'S-1':'wave','S-2':'force','S-3':'current','S-4':'geometry','S-5':'trig','S-6':'english'})[id] ||
    ({physics:'force',math:'geometry',english:'english',geography:'wave',informatics:'current',chemistry:'trig'})[subject] || 'trig';
  return h('div',{cls:'cover print paper-'+key,'aria-hidden':'true'},
    h('i',{cls:'shape'}), h('img',{alt:'',draggable:'false',loading:'lazy',src:'assets/'+key+'.webp'}));
}
function figure() {
  return h('div',{cls:'artwork','aria-hidden':'true'},
    h('div',{cls:'orbit'}),h('div',{cls:'sun'}),
    h('img',{cls:'portrait',alt:'',src:'assets/statue.webp',fetchpriority:'high',draggable:'false'}),
    h('img',{cls:'ink',alt:'',src:'assets/ink.svg',draggable:'false'}));
}
const loader = () => h('div', { cls: 'loader', role: 'status', 'aria-label': t('loading') }, [0, 1, 2].map(i => h('i', { style: `--c:${BALLS[i]};--k:${DARK[i]};--i:${i}` })));

/* ---------- тастардың физикасы ---------- */
/** Қатты денелер маскаға салынады, одан қашықтық өрісі есептеледі: тас кез келген пішінге, әріпке де, соғылып домалайды */
function distances(on, W, H) {
  const INF = 1e9, f = new Float64Array(Math.max(W, H)), v = new Int32Array(f.length), z = new Float64Array(f.length + 1), g = new Float64Array(W * H);
  for (let i = 0; i < g.length; i++) g[i] = on[i] ? 0 : INF;
  const pass = (n, at) => {
    for (let q = 0; q < n; q++) f[q] = g[at(q)];
    let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < n; q++) {
      let x;
      do x = (f[q] + q * q - f[v[k]] - v[k] * v[k]) / (2 * q - 2 * v[k]); while (x <= z[k] && --k > -1);
      k++; v[k] = q; z[k] = x; z[k + 1] = INF;
    }
    for (let q = 0, j = 0; q < n; q++) { while (z[j + 1] < q) j++; g[at(q)] = (q - v[j]) ** 2 + f[v[j]]; }
  };
  for (let x = 0; x < W; x++) pass(H, y => y * W + x);
  for (let y = 0; y < H; y++) pass(W, x => y * W + x);
  return g;
}
class Stones {
  /** solid(ctx,w,h): соғылатын пішін; paint(ctx,w,h): көрінісі */
  constructor(cls, { solid, paint, r = 11, max = 80, ready, fit = 30 }) {
    Object.assign(this, { solid, paint, r0: r, per: fit, max, list: [], w: 0, still: 0, queue: [] });
    this.el = h('canvas', { cls, 'aria-hidden': 'true' });
    this.ptr = null;
    this.el.addEventListener('pointermove', e => { const q = this.at(e), p = this.ptr; this.ptr = { ...q, vx: p ? (q.x - p.x) * 28 : 0, vy: p ? (q.y - p.y) * 28 : 0, t: performance.now() }; this.wake(); });
    this.el.addEventListener('pointerleave', () => { this.ptr = null; });
    this.el.addEventListener('pointerdown', e => { const q = this.at(e); for (let i = 0; i < 3; i++) this.drop(q.x + (i - 1) * 9, q.y - 6, undefined, (i - 1) * 160, -320); });
    (ready || Promise.resolve()).then(() => { new ResizeObserver(() => this.fit()).observe(this.el); });
    new IntersectionObserver(l => { this.seen = l[0].isIntersecting; this.wake(); }).observe(this.el);
  }
  at(e) { const b = this.el.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; }
  fit() {
    const w = this.el.clientWidth, H = this.el.clientHeight;
    if (!w || !H || (w === this.w && H === this.h)) return;
    const old = this.w; this.w = w; this.h = H;
    const d = this.dpr = Math.min(2, devicePixelRatio || 1), S = this.S = 3;
    this.el.width = w * d; this.el.height = H * d;
    this.r = Math.max(6, Math.min(this.r0, w / this.per));
    const W = this.W = Math.ceil(w / S), G = this.G = Math.ceil(H / S), m = document.createElement('canvas');
    m.width = W; m.height = G;
    const c = m.getContext('2d', { willReadFrequently: true });
    c.scale(1 / S, 1 / S); this.solid(c, w, H, this.r);
    const px = c.getImageData(0, 0, W, G).data, on = new Uint8Array(W * G), off = new Uint8Array(W * G);
    for (let i = 0; i < on.length; i++) { on[i] = px[i * 4 + 3] > 127; off[i] = !on[i]; }
    const a = distances(on, W, G), b = distances(off, W, G);
    this.f = new Float32Array(W * G);
    for (let i = 0; i < a.length; i++) this.f[i] = (Math.sqrt(Math.min(a[i], 1e7)) - Math.sqrt(Math.min(b[i], 1e7))) * S;
    this.bg = document.createElement('canvas'); this.bg.width = w * d; this.bg.height = H * d;
    const p = this.bg.getContext('2d'); p.scale(d, d); this.paint(p, w, H, this.r);
    if (old) for (const o of this.list) { o.x *= w / old; o.y = Math.min(o.y, H - 20); }
    this.queue.splice(0).forEach(q => this.drop(...q));
    this.wake();
    if (calm()) for (let i = 0; i < 400; i++) this.step(1 / 60);
    this.draw();
  }
  d(x, y) {
    x = Math.max(0, Math.min(this.W - 1.001, x / this.S - .5)); y = Math.max(0, Math.min(this.G - 1.001, y / this.S - .5));
    const i = x | 0, j = y | 0, u = x - i, v = y - j, k = j * this.W + i, f = this.f, R = i + 1 < this.W ? 1 : 0, D = j + 1 < this.G ? this.W : 0;
    return (f[k] * (1 - u) + f[k + R] * u) * (1 - v) + (f[k + D] * (1 - u) + f[k + D + R] * u) * v;
  }
  drop(x, y, k = Math.floor(Math.random() * 4), vx = (Math.random() - .5) * 60, vy = 0) {
    if (!this.w) { this.queue.push([x, y, k, vx, vy]); return; }
    if (x === undefined || x === null) x = this.r * 2 + Math.random() * (this.w - this.r * 4);
    if (this.list.length >= this.max) this.list.shift();
    this.list.push({ x, y: y ?? -20 - Math.random() * 30, vx, vy, k, a: Math.random() * 6 });
    this.wake();
    if (calm()) { for (let i = 0; i < 200; i++) this.step(1 / 60); this.draw(); }
  }
  /** Тастарды біртіндеп төгу */
  pour(n, gap = 70, x) {
    if (calm()) { for (let i = 0; i < n; i++) this.drop(x); return; }
    let i = 0;
    const go = () => { if (i++ < n && (this.el.isConnected || i < 3)) { this.drop(x === undefined ? undefined : x + (Math.random() - .5) * 60); setTimeout(go, gap); } };
    go();
  }
  wake() { this.still = 0; if (!this.raf && this.w && this.seen !== false && !calm()) { this.last = performance.now(); this.raf = requestAnimationFrame(n => this.tick(n)); } }
  tick(now) {
    this.raf = 0;
    if (!this.el.isConnected || this.seen === false) return;
    const dt = Math.min(.034, (now - this.last) / 1000); this.last = now;
    if (this.each) this.each(dt);
    const fast = this.step(dt);
    this.draw();
    this.still = fast ? 0 : this.still + dt;
    if (this.still < 1.2) this.raf = requestAnimationFrame(n => this.tick(n));
  }
  step(dt) {
    const L = this.list, r = this.r, n = 3, q = dt / n, p = this.ptr;
    let fast = false;
    if (p && performance.now() - p.t < 90) for (const o of L) { const dx = o.x - p.x, dy = o.y - p.y, e = Math.hypot(dx, dy) || 1; if (e < r + 34) { o.vx += dx / e * 170 + p.vx * .25; o.vy += dy / e * 170 + p.vy * .25; } }
    for (let z = 0; z < n; z++) {
      for (const o of L) {
        o.vy += 1500 * q; const v = Math.hypot(o.vx, o.vy); if (v > 1100) { o.vx *= 1100 / v; o.vy *= 1100 / v; }
        o.x += o.vx * q; o.y += o.vy * q;
      }
      for (let i = 0; i < L.length; i++) for (let j = i + 1; j < L.length; j++) {
        const A = L[i], B = L[j], dx = B.x - A.x, dy = B.y - A.y;
        if (dx > 2 * r || dx < -2 * r || dy > 2 * r || dy < -2 * r) continue;
        const e = Math.hypot(dx, dy) || .01; if (e >= 2 * r) continue;
        const nx = dx / e, ny = dy / e, m = (2 * r - e) * .48; A.x -= nx * m; A.y -= ny * m; B.x += nx * m; B.y += ny * m;
        const s1 = (B.vx - A.vx) * nx + (B.vy - A.vy) * ny; if (s1 < 0) { const im = -s1 * (s1 < -60 ? .68 : .5); A.vx -= nx * im; A.vy -= ny * im; B.vx += nx * im; B.vy += ny * im; }
      }
      for (const o of L) {
        if (o.x < r) { o.x = r; o.vx = Math.abs(o.vx) * .4; } if (o.x > this.w - r) { o.x = this.w - r; o.vx = -Math.abs(o.vx) * .4; }
        const e = this.d(o.x, o.y);
        if (o.y > 0 && e < r) {
          let nx = this.d(o.x + 3, o.y) - this.d(o.x - 3, o.y), ny = this.d(o.x, o.y + 3) - this.d(o.x, o.y - 3); const l = Math.hypot(nx, ny) || 1; nx /= l; ny /= l;
          o.x += nx * (r - e); o.y += ny * (r - e);
          const vn = o.vx * nx + o.vy * ny; if (vn < 0) { const b = vn < -70 ? 1.42 : 1; o.vx -= nx * vn * b; o.vy -= ny * vn * b; }
          o.vx *= 1 - .9 * q; o.vy *= 1 - .9 * q;
        }
      }
    }
    for (const o of L) { o.a += o.vx * dt / r; if (o.vx * o.vx + o.vy * o.vy > 420) fast = true; }
    return fast;
  }
  draw() {
    const c = this.el.getContext('2d'), r = this.r;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, this.el.width, this.el.height); c.drawImage(this.bg, 0, 0); c.scale(this.dpr, this.dpr);
    for (const o of this.list) {
      c.fillStyle = DARK[o.k]; c.beginPath(); c.arc(o.x, o.y, r, 0, 7); c.fill();
      c.fillStyle = BALLS[o.k]; c.beginPath(); c.arc(o.x, o.y - r * .1, r * .9, 0, 7); c.fill();
      c.fillStyle = DARK[o.k]; c.beginPath(); c.arc(o.x + Math.cos(o.a) * r * .5, o.y - r * .1 + Math.sin(o.a) * r * .5, r * .15, 0, 7); c.fill();
      c.fillStyle = 'rgba(255,255,255,.7)'; c.beginPath(); c.arc(o.x - r * .32, o.y - r * .42, r * .17, 0, 7); c.fill();
    }
  }
}
const roundRect = (c, x, y, w, H, r) => { c.beginPath(); c.roundRect(x, y, w, H, r); };
/** Қазан: жиналған тастар салынатын ыдыс */
function qazan(cls, r = 10, max = 70) {
  const hole = (c, w, H) => { roundRect(c, 4, -80, w - 8, H + 76, Math.min(44, H * .5)); c.fill(); };
  return new Stones(cls, { r, max,
    solid(c, w, H) { c.fillRect(0, 0, w, H); c.globalCompositeOperation = 'destination-out'; hole(c, w, H); },
    paint(c, w, H) { c.fillStyle = PIT; hole(c, w, H); c.fillStyle = EDGE; c.fillRect(4, 0, w - 8, 5); } });
}
/** Тасты бір жерден екінші жерге доғамен ұшыру */
function fly(from, to, k, done) {
  if (calm() || !from.animate) return done();
  const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), x0 = a.left + a.width / 2, y0 = a.top + a.height / 2, x1 = b.left + b.width * (.25 + Math.random() * .5), y1 = b.top + 6;
  const e = h('i', { cls: 'stone', style: `--c:${BALLS[k]};--k:${DARK[k]}` }); document.body.append(e);
  const up = Math.max(90, Math.abs(y1 - y0) * .5);
  const an = e.animate(Array.from({ length: 13 }, (_, i) => { const u = i / 12; return { transform: `translate(${x0 + (x1 - x0) * u}px,${y0 + (y1 - y0) * u - 4 * up * u * (1 - u)}px) rotate(${u * 540}deg)` }; }), { duration: 620, easing: 'linear' });
  an.onfinish = an.oncancel = () => { e.remove(); done(x1 - b.left); };
}

/** Ай аттары өзімізде: көп құрылғыда қазақша күнтізбе жоқ, браузер «M12» деп шығарады */
const KK_MONTHS = ['қаңтар', 'ақпан', 'наурыз', 'сәуір', 'мамыр', 'маусым', 'шілде', 'тамыз', 'қыркүйек', 'қазан', 'қараша', 'желтоқсан'];
const pad2 = n => String(n).padStart(2, '0');
const stampText = v => { const d = new Date(v); return `${pad2(d.getDate())}.${pad2(d.getMonth() + 1)}.${d.getFullYear()} ${pad2(d.getHours())}:${pad2(d.getMinutes())}`; };
