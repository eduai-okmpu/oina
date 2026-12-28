'use strict';
/* Суреттер: әр пәннің өз өрнегі, әр ойынның өз белгісі */
const NS = 'http://www.w3.org/2000/svg';
function s(tag, a, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) e.setAttribute(k, a[k]);
  e.append(...kids); return e;
}
const SUN = '#ffc53a', CORAL = '#ff7a59', SKY = '#bfe6f2', WHITE = '#ffffff';
const COLOR = { physics: '#00594f', math: '#c5371f', informatics: '#27468f', chemistry: '#7b3591', biology: '#3b7320', geography: '#0a6c88',
  history: '#8c4f00', kazakh: '#00594f', russian: '#27468f', english: '#a82350', other: '#3f4d57' };
function rng(text) {
  let x = 2166136261;
  for (const c of text) x = Math.imul(x ^ c.charCodeAt(0), 16777619) >>> 0;
  return () => { x = x + 0x6D2B79F5 >>> 0; let y = Math.imul(x ^ x >>> 15, 1 | x); y ^= y + Math.imul(y ^ y >>> 7, 61 | y); return ((y ^ y >>> 14) >>> 0) / 4294967296; };
}
const PATTERN = {
  physics(g, r) { // интерференция: екі толқын көзі
    const a = [60 + r() * 70, 60 + r() * 80], b = [200 + r() * 70, 50 + r() * 100];
    for (const [[x, y], c] of [[a, WHITE], [b, SUN]]) for (let i = 1; i < 9; i++) g.append(s('circle', { cx: x, cy: y, r: i * 21, fill: 'none', stroke: c, 'stroke-width': 5, opacity: .95 - i * .09 }));
    g.append(s('circle', { cx: a[0], cy: a[1], r: 11, fill: CORAL }), s('circle', { cx: b[0], cy: b[1], r: 11, fill: CORAL }));
  },
  math(g, r) { // ширек шеңберлер мен үшбұрыштар
    const c = [SUN, WHITE, '#ffab93', '#8f2412'];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 8; x++) {
      const k = Math.floor(r() * 4), f = c[Math.floor(r() * 4)], t = `translate(${x * 40 + 20} ${y * 40 + 20}) rotate(${k * 90})`;
      if (r() < .22) continue;
      g.append(s('path', { d: r() < .6 ? 'M-20-20A40 40 0 0 1 20 20H-20Z' : 'M-20-20L20 20H-20Z', transform: t, fill: f }));
    }
  },
  informatics(g, r) { // пиксельдер
    const c = [SUN, WHITE, '#89a6ee', CORAL];
    for (let y = 0; y < 8; y++) for (let x = 0; x < 7; x++) if (r() < .5) {
      const f = c[Math.floor(r() * 4)];
      for (const q of x === 6 ? [6] : [x, 12 - x]) g.append(s('rect', { x: q * 25 - 2, y: y * 25, width: 25.4, height: 25.4, fill: f }));
    }
  },
  chemistry(g, r) { // бензол торы
    const c = [SUN, WHITE, '#d6a1e6', CORAL];
    for (let y = 0; y < 5; y++) for (let x = 0; x < 7; x++) {
      const cx = x * 52 + (y % 2) * 26, cy = y * 45 + 10, pts = [0, 1, 2, 3, 4, 5].map(i => [cx + 27 * Math.sin(i * Math.PI / 3), cy + 27 * Math.cos(i * Math.PI / 3)].join()).join(' '), v = r();
      g.append(s('polygon', { points: pts, fill: v < .3 ? c[Math.floor(r() * 4)] : 'none', stroke: WHITE, 'stroke-width': 4, 'stroke-opacity': .55 }));
    }
  },
  biology(g, r) { // жапырақтар
    const c = [SUN, WHITE, '#a9d977', '#1f4a0c'];
    for (let y = 0; y < 4; y++) for (let x = 0; x < 7; x++) g.append(s('path', { d: 'M0-25C24-12 24 12 0 25C-24 12-24-12 0-25Z', transform: `translate(${x * 50 + 10} ${y * 54 + 18}) rotate(${r() < .5 ? 45 : -45})`, fill: c[Math.floor(r() * 4)] }));
  },
  geography(g, r) { // биіктік сызықтары
    const x = 90 + r() * 140, y = 60 + r() * 80, w = Array.from({ length: 10 }, () => .78 + r() * .5), c = ['none', 'none', '#2b8ba6', '#7cc3d4', WHITE, SUN];
    for (let i = 0; i < 9; i++) {
      const p = w.map((k, a) => [x + Math.cos(a * Math.PI / 5) * k * (205 - i * 24) * 1.15, y + Math.sin(a * Math.PI / 5) * k * (205 - i * 24) * .8]);
      const m = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2].map(n => n.toFixed(1)).join(' ');
      g.append(s('path', { d: 'M' + m(p[9], p[0]) + p.map((q, k) => `Q${q[0].toFixed(1)} ${q[1].toFixed(1)} ${m(q, p[(k + 1) % 10])}`).join('') + 'Z', fill: i > 3 ? c[Math.min(5, i - 2)] : 'none', stroke: WHITE, 'stroke-width': 3, 'stroke-opacity': .6 }));
    }
  },
  history(g, r) { // қошқар мүйіз
    const c = [SUN, WHITE, '#ffb27d'];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 4; x++) {
      const f = c[Math.floor(r() * 3)], u = s('g', { transform: `translate(${x * 88 + 28} ${y * 104 + 50}) scale(1 ${(x + y) % 2 ? -1 : 1})`, fill: 'none', stroke: f, 'stroke-width': 10, 'stroke-linecap': 'round' });
      for (const k of [1, -1]) u.append(s('path', { d: 'M0 40V4C0-34 34-38 34-10C34 8 12 8 14-8', transform: `scale(${k} 1)` }));
      g.append(u);
    }
  },
  kazakh(g, r) { letters(g, r, 'ӘҒҚҢӨҰҮІҺ'); }, russian(g, r) { letters(g, r, 'ЯЖЮЩФЭЫБД'); }, english(g, r) { letters(g, r, 'AGQRSKWMB'); },
  other(g, r) { // тоғызқұмалақ
    const c = [SUN, WHITE, CORAL, SKY];
    for (let y = 0; y < 2; y++) for (let x = 0; x < 7; x++) {
      g.append(s('rect', { x: x * 46 + 6, y: y * 98 + 8, width: 34, height: 86, rx: 17, fill: '#26323a' }));
      for (let i = 0, n = 1 + Math.floor(r() * 4); i < n; i++) g.append(s('circle', { cx: x * 46 + 23, cy: y * 98 + 78 - i * 19, r: 9, fill: c[Math.floor(r() * 4)] }));
    }
  }
};
function letters(g, r, abc) {
  const c = [SUN, WHITE, CORAL, SKY], from = Math.floor(r() * 9);
  for (let i = 0; i < 10; i++) g.append(s('text', { x: (i % 5) * 66 + 28, y: i < 5 ? 88 : 184, 'text-anchor': 'middle', 'font-size': 92, 'font-weight': 900, fill: c[Math.floor(r() * 4)] })), g.lastChild.textContent = abc[(from + i * 4) % abc.length];
}
function cover(subject, seed) {
  const g = s('svg', { viewBox: '0 0 320 200', class: 'cover', preserveAspectRatio: 'xMidYMid slice', 'aria-hidden': 'true' });
  g.append(s('rect', { width: 320, height: 200, fill: COLOR[subject] || COLOR.other }));
  (PATTERN[subject] || PATTERN.other)(g, rng(seed));
  return g;
}
/** Ойын түрлерінің суреттері */
function modeArt(m) {
  const g = s('svg', { viewBox: '0 0 200 120', class: 'mode-art', 'aria-hidden': 'true' }), ink = '#10302c';
  if (m === 'quiz') {
    g.append(s('circle', { cx: 62, cy: 62, r: 46, fill: WHITE }), s('path', { d: 'M62 62V16A46 46 0 1 1 22 85Z', fill: CORAL }), s('circle', { cx: 62, cy: 62, r: 7, fill: ink }), s('path', { d: 'M62 62V26', stroke: ink, 'stroke-width': 7, 'stroke-linecap': 'round' }));
    ['#00594f', SUN, '#27468f', CORAL].forEach((c, i) => g.append(s('rect', { x: 124 + (i % 2) * 36, y: 28 + (i >> 1) * 36, width: 31, height: 31, rx: 7, fill: c })));
  } else if (m === 'pairs') {
    g.append(s('path', { d: 'M74 38C104 38 96 86 126 86', stroke: ink, 'stroke-width': 6, fill: 'none' }), s('path', { d: 'M74 86C104 86 96 38 126 38', stroke: ink, 'stroke-width': 6, fill: 'none' }));
    [[14, 18, '#00594f'], [14, 66, CORAL], [126, 18, CORAL], [126, 66, '#00594f']].forEach(([x, y, c]) => g.append(s('rect', { x, y, width: 60, height: 40, rx: 8, fill: c })));
  } else {
    [['#00594f', 128], [CORAL, 164], ['#27468f', 86]].forEach(([c, x], i) => {
      const y = 26 + i * 36;
      g.append(s('path', { d: `M16 ${y}H184`, stroke: WHITE, 'stroke-width': 12, 'stroke-linecap': 'round' }), s('path', { d: `M16 ${y}H${x}`, stroke: c, 'stroke-width': 12, 'stroke-linecap': 'round' }), s('circle', { cx: x, cy: y, r: 14, fill: c, stroke: WHITE, 'stroke-width': 5 }));
    });
  }
  return g;
}
