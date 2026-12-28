'use strict';
/* Бүкіл сайттың бір тілі: тақта мен тастар.
   Ойылған нәрсе: қойылатын орын. Дөңес нәрсе: басылатын нәрсе. Тас: уақыт, ұпай, сұрақ. */
const NS = 'http://www.w3.org/2000/svg';
function s(tag, a, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, a[k]);
  e.append(...kids); return e;
}
const BALLS = ['#ffc23d', '#ff7a5c', '#8fdcf2', '#f7fbf9'], DARK = ['#c98a08', '#c6452b', '#4aa6c1', '#b4cbc4'];
const PIT = '#0a4639', EDGE = '#07342a';
const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches;
function rng(text) {
  let x = 2166136261;
  for (const c of text) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { x = x + 0x6D2B79F5 >>> 0; let y = Math.imul(x ^ x >>> 15, 1 | x); y ^= y + Math.imul(y ^ y >>> 7, 61 | y); return ((y ^ y >>> 14) >>> 0) / 4294967296; };
}

/* ---------- тастан жиналған суреттер ---------- */
const PEGS = {
  physics: [['..###...###..', '..###...###..', '..ooo...ooo..', '..ooo...ooo..', '..ooooooooo..', '...ooooooo...', '.............'],
    ['.............', '..oo....oo...', '.o..o..o..o..', 'o....##....o.', '.#..#..#..#..', '..##....##...', '.............']],
  math: [['.....########', '.....#.......', '....#...o.o..', '#...#....o...', '.#.#....o.o..', '..#..........', '.............'],
    ['.............', '.###########.', '....#...#....', '....#...#....', '....#...#..o.', '...##...#.o..', '...#....##...'],
    ['.............', '..#.....o...o', '..#......o.o.', '#####.....o..', '..#......o.o.', '..#.....o...o', '.............']],
  informatics: [['.............', '...#...o.#...', '..#....o..#..', '.#....o....#.', '..#..o....#..', '...#.o...#...', '.............'],
    ['.###########.', '.#.........#.', '.#.o.......#.', '.#..o..oo..#.', '.#.o.......#.', '.###########.', '....#####....']],
  chemistry: [['....#####....', '.....#.#.....', '.....#.#.....', '....#...#....', '...#ooooo#...', '..#ooooooo#..', '..#########..'],
    ['.............', '...##...##...', '..####.####..', '...##ooo##...', '....ooooo....', '....ooooo....', '.....ooo.....']],
  biology: [['........####.', '.....#####o#.', '....####o###.', '...####o###..', '...###o###...', '...##o##.....', '...o.........']],
  geography: [['....o........', '...ooo...o...', '..#####.ooo..', '.###########.', '#############', '.............', '.............']],
  history: [['.####...####.', '#....#.#....#', '#.##.#.#.##.#', '#..#.#.#.#..#', '.##..#.#..##.', '.....#.#.....', '.....ooo.....']],
  kazakh: [['....#####....', '...#.....#...', '.........#...', '...#######...', '...#.....#...', '...#.....#...', '....#####....']],
  russian: [['....#####....', '...#....#....', '...#....#....', '....#####....', '.....#..#....', '....#...#....', '...#....#....']],
  english: [['..##.........', '.#..#........', '#....#..ooo..', '######.....o.', '#....#..oooo.', '#....#.o...o.', '#....#..oooo.']],
  other: [['..#########..', '..#.......#..', '..#.o...o.#..', '..#...o...#..', '..#.o...o.#..', '..#.......#..', '..#########..']]
};
/** Мұқаба: тақтадағы тастар пәннің белгісін құрайды */
function cover(subject, seed) {
  const set = PEGS[subject] || PEGS.other, r = rng(seed), rows = set[Math.floor(r() * set.length)];
  const a = Math.floor(r() * 4), b = (a + 1 + Math.floor(r() * 3)) % 4;
  const svg = s('svg', { viewBox: '0 0 300 172', class: 'cover', 'aria-hidden': 'true' }), id = 'p' + Math.random().toString(36).slice(2);
  svg.append(s('defs', {}, s('pattern', { id, width: 20, height: 20, x: 20, y: 16, patternUnits: 'userSpaceOnUse' }, s('circle', { cx: 10, cy: 10, r: 7.6, fill: EDGE }))),
    s('rect', { x: 20, y: 16, width: 260, height: 140, fill: `url(#${id})` }));
  rows.forEach((row, y) => [...row].forEach((c, x) => {
    if (c === '.') return;
    const k = c === '#' ? a : b, g = s('g', { class: 'peg', style: `--d:${(x * 26 + (6 - y) * 34)}ms;--w:${x * 32}ms` });
    g.append(s('circle', { cx: 30 + x * 20, cy: 26 + y * 20, r: 8.4, fill: DARK[k] }), s('circle', { cx: 30 + x * 20, cy: 25 + y * 20, r: 8, fill: BALLS[k] }), s('circle', { cx: 27.6 + x * 20, cy: 22 + y * 20, r: 2, fill: '#fff', opacity: .65 }));
    svg.append(g);
  }));
  seen.observe(svg);
  return svg;
}
const seen = new IntersectionObserver(l => l.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); seen.unobserve(e.target); } }), { threshold: .3 });

/** Ойын қалай жүретінін көрсететін кішкентай көрініс */
function modeArt(m) {
  const g = s('svg', { viewBox: '0 0 260 130', class: 'demo ' + m, 'aria-hidden': 'true' });
  const ball = (x, y, k, cls = '', r = 11) => s('g', { class: 'b ' + cls }, s('circle', { cx: x, cy: y + 1.5, r, fill: DARK[k] }), s('circle', { cx: x, cy: y, r, fill: BALLS[k] }), s('circle', { cx: x - r * .32, cy: y - r * .36, r: r * .22, fill: '#fff', opacity: .7 }));
  if (m === 'quiz') {
    [0, 1, 2, 3].forEach(i => { const x = 8 + (i % 2) * 62, y = 12 + (i >> 1) * 56; g.append(s('g', { class: 'tile t' + i }, s('rect', { x, y: y + 6, width: 54, height: 40, rx: 11, fill: DARK[i] }), s('rect', { x, y, width: 54, height: 40, rx: 11, fill: BALLS[i] }))); });
    g.append(s('path', { d: 'M150 62V78A40 40 0 0 0 190 118H210A40 40 0 0 0 250 78V62Z', fill: EDGE }), ball(182, 105, 0), ball(206, 106, 2), ball(195, 86, 1), ball(97, 32, 1, 'fly'));
  } else if (m === 'pairs') {
    [0, 1, 2].forEach(i => { const y = 24 + i * 41, to = [1, 2, 0][i];
      g.append(s('path', { d: `M50 ${y}C130 ${y} 130 ${24 + to * 41} 210 ${24 + to * 41}`, class: 'link l' + i, stroke: BALLS[i], pathLength: 1 })); });
    [0, 1, 2].forEach(i => { const y = 24 + i * 41; g.append(s('circle', { cx: 36, cy: y, r: 17, fill: EDGE }), ball(36, y, i, '', 12), s('circle', { cx: 224, cy: 24 + [1, 2, 0][i] * 41, r: 17, fill: EDGE }), ball(224, 24 + [1, 2, 0][i] * 41, i, 'pop p' + i, 12)); });
  } else {
    [0, 1, 2].forEach(i => { const y = 24 + i * 41; g.append(s('rect', { x: 10, y: y - 14, width: 240, height: 28, rx: 14, fill: EDGE }), s('circle', { cx: 236, cy: y, r: 5, fill: '#1d7a66' }), ball(24, y, i, 'run r' + i)); });
  }
  return g;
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
const FONT = '900 100px Geologica';
/** Басты бет: әріптерге құйылатын тастар, астында тоғыз отау */
function heroBoard() {
  const word = 'ОЙНА', cups = 9, gap = .085;
  // Әріптер арасы тас өтетіндей кең
  const lay = (c, w, H) => {
    c.font = FONT; const ws = [...word].map(z => c.measureText(z).width / 100), k = ws.reduce((x, y) => x + y) + gap * 3;
    const top = w < 700 ? 60 : 92, fl = H - Math.min(74, w * .09), size = Math.min(w * .95 / k, (fl - top) * .88), y = fl - size * .17;
    let x = (w - size * k) / 2; const xs = ws.map(z => { const q = x; x += (z + gap) * size; return q; });
    return { size, y, fl, put: (dy = 0) => { c.font = FONT.replace('100px', size + 'px'); [...word].forEach((z, n) => c.fillText(z, xs[n], y + dy)); } };
  };
  const floor = (c, w, H, fl) => { const g = w / cups, r = g * .4; for (let i = 0; i < cups; i++) { c.beginPath(); c.ellipse(g * (i + .5), fl, r, H - fl - 8, 0, 0, Math.PI); c.fill(); } };
  const b = new Stones('hero-board', { r: 14, max: 120, fit: 48, ready: document.fonts.load(FONT, word),
    solid(c, w, H) {
      const { size, fl, put } = lay(c, w, H);
      c.fillRect(0, fl, w, H); c.globalCompositeOperation = 'destination-out'; floor(c, w, H, fl); c.globalCompositeOperation = 'source-over';
      put(); put(size * .05);
    },
    paint(c, w, H) {
      const { size, fl, put } = lay(c, w, H);
      c.fillStyle = EDGE; floor(c, w, H, fl);
      c.fillStyle = EDGE; for (let i = Math.round(size * .055); i > 0; i--) put(i);
      c.fillStyle = '#f7fbf9'; put();
    } });
  if (calm()) for (let i = 0; i < 34; i++) b.drop();
  // Тастар үздіксіз айналымда: ескісі отаудан кетеді, жаңасы жоғарыдан түседі
  let wait = 0, used = 0;
  b.each = dt => {
    wait -= dt; const full = Math.min(b.max, Math.round(b.w / 13));
    if (wait > 0 || used > full + 60) return;
    if (b.list.length >= full) b.list.shift();
    b.drop(); used++; wait = b.list.length < full ? .06 : .55;
  };
  b.el.addEventListener('pointerenter', () => { used = Math.min(used, 40); });
  return b;
}
const roundRect = (c, x, y, w, H, r) => { c.beginPath(); c.roundRect(x, y, w, H, r); };
/** Қазан: жиналған тастар салынатын ыдыс */
function qazan(cls, r = 10, max = 70) {
  const hole = (c, w, H) => { roundRect(c, 4, -80, w - 8, H + 76, Math.min(44, H * .5)); c.fill(); };
  return new Stones(cls, { r, max,
    solid(c, w, H) { c.fillRect(0, 0, w, H); c.globalCompositeOperation = 'destination-out'; hole(c, w, H); },
    paint(c, w, H) { c.fillStyle = PIT; hole(c, w, H); c.fillStyle = EDGE; c.fillRect(4, 0, w - 8, 5); } });
}
/** Тіркелу бетіндегі тақта: шегелер арасынан түсетін тастар */
function plinko() {
  const each = (w, H, fn) => { const g = 62; for (let y = 70, k = 0; y < H - 110; y += 54, k++) for (let x = (k % 2 ? g / 2 : 0) + (w % g) / 2; x < w; x += g) fn(x, y); };
  const cup = (c, w, H) => { roundRect(c, 14, H - 92, w - 28, 80, 40); c.fill(); };
  return new Stones('plinko', { r: 13, max: 60,
    solid(c, w, H) { c.fillRect(0, H - 60, w, 60); c.globalCompositeOperation = 'destination-out'; cup(c, w, H); c.globalCompositeOperation = 'source-over'; each(w, H, (x, y) => { c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }); },
    paint(c, w, H) { c.fillStyle = EDGE; cup(c, w, H); each(w, H, (x, y) => { c.fillStyle = EDGE; c.beginPath(); c.arc(x, y + 3, 7, 0, 7); c.fill(); c.fillStyle = '#2f9780'; c.beginPath(); c.arc(x, y, 7, 0, 7); c.fill(); }); } });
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
