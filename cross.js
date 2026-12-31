'use strict';
/* Кроссворд: сөздерді торға орналастыру және тақтаның өзі. Сұрақ ретінде де, бөлек ойын ретінде де осы тақта қолданылады. */
Object.assign(I18N, {
  cross: 'Кроссворд', crossShort: 'Кроссворд', crossHint: 'Анықтамасынан сөзін тап', crossP: 'Анықтамаларды оқып, торды толтырыңыз. Ойынды кез келген сәтте сақтап, кейін жалғастыруға болады.',
  crAcross: 'Көлденеңінен', crDown: 'Тігінен', crCheck: 'Тексеру', crLetter: 'Әріпті ашу', crWord: 'Сөзді ашу', crBig: 'Үлкейту', crSmall: 'Кішірейту', crDone: '{0} / {1} сөз', crWrong: '{0} әріп қате', crClean: 'Әзірге қате жоқ', crHints: 'Көмек: {0}',
  crCell: '{0}-қатар, {1}-баған', crNext: 'Келесі сөз', crPrev: 'Алдыңғы сөз', crClues: 'Анықтамалар', fewW: 'Кроссвордқа кемінде 4 сөз керек'
});
const LETTER = /\p{L}/u;
/** Тек әріптер қалады: «Ом заңы» → «ОМЗАҢЫ» емес, екі сөзден тұратын терминдер алынбайды */
function crossWords(list) {
  const seen = new Set();
  return (Array.isArray(list) ? list : []).map(x => ({ w: String(x?.w ?? '').normalize('NFC').trim().toUpperCase().replace(/[-–‑'’]/g, ''), c: String(x?.c ?? '').trim() }))
    .filter(x => x.w.length >= 2 && x.w.length <= 22 && [...x.w].every(c => LETTER.test(c)) && x.c && !seen.has(x.w) && seen.add(x.w));
}
/** Тесттегі барлық жарамды сөз: арнайы тізім, жұптар, «сөзін жазу» сұрақтары */
function crossOf(test) {
  const one = s => /^[\p{L}\-–‑'’]{2,22}$/u.test(String(s).trim());
  const from = [...(test.words || []), ...(test.questions || []).flatMap(q => kindOf(q) === 'cross' ? q.words || [] : kindOf(q) === 'type' && one(filled(q.answers)[0] || '') ? [{ w: filled(q.answers)[0], c: q.text }] : []),
    ...(test.pairs || []).flatMap(p => one(p.left) ? [{ w: p.left, c: p.right }] : one(p.right) ? [{ w: p.right, c: p.left }] : [])];
  return crossWords(from).slice(0, 400);
}
const layouts = new Map();
/** Бірдей тізім әрдайым бірдей тор береді, сондықтан сақталған ойын кейін дәл жалғасады */
function crossLayout(list) {
  const key = list.map(x => x.w + '\t' + x.c).join('\n');
  if (layouts.has(key)) return layouts.get(key);
  const grid = new Map(), at = (x, y) => grid.get(x * 4096 + y), byLetter = new Map(), placed = [];
  let box = [0, 0, 0, 0];
  const put = (item, x, y, d) => {
    [...item.w].forEach((c, k) => { const X = x + (d ? 0 : k), Y = y + (d ? k : 0), id = X * 4096 + Y, had = grid.get(id); if (had) had.d |= 1 << d; else { grid.set(id, { c, d: 1 << d }); if (!byLetter.has(c)) byLetter.set(c, []); byLetter.get(c).push([X, Y]); } });
    placed.push({ ...item, x, y, d, len: item.w.length });
    box = [Math.min(box[0], x), Math.min(box[1], y), Math.max(box[2], x + (d ? 0 : item.w.length - 1)), Math.max(box[3], y + (d ? item.w.length - 1 : 0))];
  };
  /** Ұтымды орын: қиылысы көп, тор шаршыға жақын. Жарамаса, -1 */
  const fit = (w, x, y, d) => {
    const dx = d ? 0 : 1, dy = d ? 1 : 0, n = w.length;
    if (at(x - dx, y - dy) || at(x + dx * n, y + dy * n)) return -1;
    let cross = 0;
    for (let k = 0; k < n; k++) {
      const X = x + dx * k, Y = y + dy * k, c = at(X, Y);
      if (c) { if (c.c !== w[k] || c.d & (1 << d)) return -1; cross++; }
      else if (at(X + dy, Y + dx) || at(X - dy, Y - dx)) return -1;
    }
    if (!cross) return -1;
    const W = Math.max(box[2], x + dx * (n - 1)) - Math.min(box[0], x) + 1, H = Math.max(box[3], y + dy * (n - 1)) - Math.min(box[1], y) + 1;
    return cross * 40 + 1000 - Math.max(W, H * 1.15) * 6 - W * H * .02;
  };
  let wait = list.map((x, i) => ({ ...x, w: x.w, i })).sort((a, b) => b.w.length - a.w.length || a.i - b.i);
  while (wait.length) {
    let moved = false; const rest = [];
    for (const item of wait) {
      if (!placed.length) { put(item, 0, 0, 0); moved = true; continue; }
      let best = null;
      const w = [...item.w];
      for (let k = 0; k < w.length; k++) {
        const spots = byLetter.get(w[k]) || [];
        // Өте үлкен торда барлық орынды тексеру қажет емес: соңғы қойылғандардан бастап қараймыз
        for (let s = spots.length - 1, seen = 0; s >= 0 && seen < 220; s--, seen++) for (const d of [0, 1]) { const [X, Y] = spots[s], x = X - (d ? 0 : k), y = Y - (d ? k : 0), v = fit(w, x, y, d); if (v > (best?.v ?? -1)) best = { v, x, y, d }; }
      }
      if (best) { put(item, best.x, best.y, best.d); moved = true; } else rest.push(item);
    }
    // Ешкіммен қиылыспайтын сөз тордың астына бөлек қойылады, жоғалып кетпейді
    if (!moved) { const item = rest.shift(); put(item, box[0], box[3] + 2, 0); }
    wait = rest;
  }
  for (const p of placed) { p.x -= box[0]; p.y -= box[1]; }
  placed.sort((a, b) => a.y - b.y || a.x - b.x || a.d - b.d);
  let n = 0, last = '';
  for (const p of placed) { const here = p.x + ',' + p.y; if (here !== last) { n++; last = here; } p.n = n; }
  const out = { lat: placed.some(p => /[A-Z]/.test(p.w)), words: placed, W: placed.length ? box[2] - box[0] + 1 : 0, H: placed.length ? box[3] - box[1] + 1 : 0 };
  if (layouts.size > 30) layouts.clear();
  layouts.set(key, out);
  return out;
}

/** c: { W, H, w: [{x,y,d,n,len,c}] }. Жауаптар берілмейді: тақта оларды білмейді, тексеру сыртта жасалады */
function crossBoard(c, { mini = false, change, done } = {}) {
  const cells = new Map(), words = c.w; let skip = [], cur = 0, pos = 0, dead = false, size = 0;
  const pad = h('div', { cls: 'cr-pad', style: `--w:${c.W};--h:${c.H}` });
  const catcher = h('input', { cls: 'cr-catch', autocomplete: 'off', autocapitalize: 'characters', autocorrect: 'off', spellcheck: 'false', 'aria-label': t('cross'), value: ' ' });
  words.forEach((w, k) => { for (let i = 0; i < w.len; i++) { const x = w.x + (w.d ? 0 : i), y = w.y + (w.d ? i : 0), id = x + ',' + y; let q = cells.get(id); if (!q) { q = { x, y, v: '', in: [], el: h('div', { cls: 'cr-cell', style: `--x:${x};--y:${y}` }, h('span', {})) }; cells.set(id, q); } q.in.push([k, i]); if (!i && !q.el.querySelector('small')) q.el.prepend(h('small', {}, String(w.n))); } });
  const list = [...cells.values()].sort((a, b) => a.y - b.y || a.x - b.x);
  pad.append(...list.map(q => q.el), catcher);
  const of = k => Array.from({ length: words[k].len }, (_, i) => cells.get((words[k].x + (words[k].d ? 0 : i)) + ',' + (words[k].y + (words[k].d ? i : 0))));
  const read = k => of(k).map(q => q.v || ' ').join('').trimEnd().replace(/ /g, '·');
  const whole = k => { const s = of(k).map(q => q.v); return s.every(Boolean) ? s.join('') : ''; };
  const clue = h('div', { cls: 'cr-clue' }), view = h('div', { cls: 'cr-view' }, pad);
  const lists = [0, 1].map(d => h('section', {}, h('h3', {}, t(d ? 'crDown' : 'crAcross')), h('ol', {}, words.map((w, k) => w.d === d && (w.li = h('li', { value: w.n }, h('button', { type: 'button', onclick: () => pick(k) }, rich(w.c), h('small', {}, `(${w.len})`))))))));
  const step = (d, label, glyph) => h('button', { type: 'button', cls: 'control', 'aria-label': t(label), onclick: () => pick((cur + d + words.length) % words.length) }, icon(glyph, 19));
  const el = h('div', { cls: 'cr' + (mini ? ' mini-cr' : '') }, h('div', { cls: 'cr-main' }, h('div', { cls: 'cr-now' }, step(-1, 'crPrev', 'back'), clue, step(1, 'crNext', 'arrow')), view), h('div', { cls: 'cr-lists' }, lists));
  function pick(k, i, quiet) {
    cur = k; const line = of(k); pos = i ?? Math.max(0, line.findIndex(q => !q.v)); if (pos < 0) pos = 0;
    skip = i === undefined ? line.slice(0, pos).map(q => q.v) : [];
    paint(); if (!quiet) focus();
  }
  function paint() {
    const line = new Set(of(cur)), here = of(cur)[pos];
    for (const q of list) { q.el.classList.toggle('on', line.has(q)); q.el.classList.toggle('at', q === here); }
    words.forEach((w, k) => { w.li?.classList.toggle('on', k === cur); w.li?.classList.toggle('full', !!whole(k)); });
    const w = words[cur]; clue.replaceChildren(h('b', {}, w.n + (w.d ? '↓' : '→')), h('span', {}, rich(w.c)), h('small', {}, `(${w.len})`));
    if (!mini) { const li = w.li, box = li?.closest('.cr-lists'); if (li && box && box.scrollHeight > box.clientHeight + 4) box.scrollTo({ top: li.offsetTop - box.clientHeight / 2, behavior: calm() ? 'auto' : 'smooth' }); }
    catcher.style.left = `calc(${here.x} * var(--cell))`; catcher.style.top = `calc(${here.y} * var(--cell))`;
    const r = here.el.getBoundingClientRect(), v = view.getBoundingClientRect();
    if (r.left < v.left || r.right > v.right || r.top < v.top || r.bottom > v.bottom) view.scrollTo({ left: here.el.offsetLeft - v.width / 2, top: here.el.offsetTop - v.height / 2, behavior: calm() ? 'auto' : 'smooth' });
  }
  const focus = () => { if (!dead) { catcher.focus({ preventScroll: true }); catcher.value = ' '; catcher.setSelectionRange(1, 1); } };
  const set = (q, v) => { q.v = v; q.el.querySelector('span').textContent = v; q.el.classList.remove('bad'); };
  const full = () => list.every(q => q.v);
  function type(ch) {
    if (dead || !LETTER.test(ch)) return;
    const line = of(cur), from = pos, own = cur;
    // Біреу сөздің тек бос әріптерін, біреу сөзді түгел тереді. Қиылысқан дайын әріпті қайта терсе, оны өткізіп жібереміз
    if (skip.length && fitLetter(ch.toUpperCase()) === skip[0]) { skip.shift(); return; }
    if (!line[pos].fixed) set(line[pos], fitLetter(ch.toUpperCase()));
    const next = line.findIndex((q, i) => i > pos && !q.v); 
    if (pos < line.length - 1) pos = next > 0 ? next : pos + 1; else { const k = words.findIndex((_, j) => !whole((cur + 1 + j) % words.length)); if (k >= 0) { cur = (cur + 1 + k) % words.length; pos = Math.max(0, of(cur).findIndex(q => !q.v)); } }
    skip = cur === own ? line.slice(from + 1, pos).map(q => q.v) : of(cur).slice(0, pos).map(q => q.v);
    paint(); change?.(); if (full()) done?.();
  }
  function wipe() { if (dead) return; skip = []; const line = of(cur); if (line[pos].v && !line[pos].fixed) set(line[pos], ''); else if (pos > 0) { pos--; if (!line[pos].fixed) set(line[pos], ''); } paint(); change?.(); }
  /** Латын «A» терілсе де, кирилл торда «А» болып жазылады */
  const BACK = Object.fromEntries(Object.entries(LOOKS).map(([a, b]) => [b, a]));
  const fitLetter = ch => ((c.lat ? BACK : LOOKS)[ch.toLowerCase()] || ch).toUpperCase();
  // Телефон пернетақтасы keydown бермейді, сондықтан мәтін өрісіне түскен әріп оқылады
  catcher.addEventListener('input', () => { const s = catcher.value; catcher.value = ' '; catcher.setSelectionRange(1, 1); if (!s.length) return wipe(); for (const ch of s.replace(/ /g, '')) type(ch); });
  catcher.addEventListener('keydown', e => {
    e.stopPropagation(); if (e.ctrlKey || e.metaKey || e.altKey) return;
    const go = { ArrowRight: [1, 0], ArrowLeft: [-1, 0], ArrowDown: [0, 1], ArrowUp: [0, -1] }[e.key];
    if (go) { e.preventDefault(); const q = of(cur)[pos], n = cells.get((q.x + go[0]) + ',' + (q.y + go[1])); if (n) { const want = go[1] ? 1 : 0, at = n.in.find(([k]) => words[k].d === want) || n.in[0]; pick(at[0], at[1]); } }
    else if (e.key === 'Tab' && !mini) { e.preventDefault(); pick((cur + (e.shiftKey ? -1 : 1) + words.length) % words.length); }
    else if (e.key === 'Backspace') { e.preventDefault(); wipe(); }
    else if (e.key === 'Enter') { e.preventDefault(); pick((cur + 1) % words.length); }
  });
  pad.addEventListener('click', e => { const r = pad.getBoundingClientRect(), x = Math.floor((e.clientX - r.left) / size), y = Math.floor((e.clientY - r.top) / size), q = cells.get(x + ',' + y); if (!q || dead) return; const same = q === of(cur)[pos], at = q.in.length > 1 && (same || q.in.every(([k]) => k !== cur)) ? q.in.find(([k]) => same ? k !== cur : true) : q.in.find(([k]) => k === cur) || q.in[0]; pick(at[0], at[1]); });
  const zoom = px => { size = Math.max(16, Math.min(64, Math.round(px))); pad.style.setProperty('--cell', size + 'px'); };
  /** Тор көрініске сыймаса, ұяшық 24 пиксельден кішіреймейді: айналдырып қарауға болады */
  const measure = () => { const w = view.clientWidth || 600, H = mini ? 460 : Math.max(320, innerHeight - 260); zoom(Math.max(mini ? 24 : 27, Math.min(mini ? 40 : 46, (w - 4) / c.W, H / c.H))); };
  requestAnimationFrame(() => { measure(); if (words.length) pick(0, 0, true); });
  return {
    el, view, focus, pick, zoom: k => zoom(size * k), lock: () => { dead = true; el.classList.add('dead'); catcher.disabled = true; },
    words: () => words.map((_, k) => whole(k)), parts: () => words.map((_, k) => read(k)), full,
    /** Сақталған әріптер, қатар-қатар: бос ұяшық нүкте */
    dump: () => list.map(q => q.v || '.').join(''), load: s => { [...s].forEach((ch, i) => { if (list[i] && ch !== '.') set(list[i], ch); }); paint(); },
    fill: a => a.forEach((s, k) => { if (s) [...s].forEach((ch, i) => set(of(k)[i], ch.toUpperCase())); }),
    /** Қате әріптерді белгілейді, санын қайтарады */
    check(right) { let bad = 0; right.forEach((w, k) => of(k).forEach((q, i) => { const no = q.v && plain(q.v) !== plain(w[i]); if (no && !q.el.classList.contains('bad')) { bad++; q.el.classList.add('bad'); } })); return bad; },
    open(right, wholeWord) { const line = of(cur), all = wholeWord ? line.map((_, i) => i) : [line[pos].v && plain(line[pos].v) === plain(right[cur][pos]) ? line.findIndex((q, i) => plain(q.v) !== plain(right[cur][i])) : pos]; for (const i of all) if (i >= 0) { set(line[i], right[cur][i]); line[i].fixed = true; line[i].el.classList.add('given'); } paint(); change?.(); if (full()) done?.(); },
    reveal(right) { right.forEach((w, k) => { const ok = plain(whole(k)) === plain(w); words[k].li?.classList.add(ok ? 'good' : 'bad'); }); right.forEach((w, k) => of(k).forEach((q, i) => { const ok = plain(q.v) === plain(w[i]); q.el.classList.add(ok ? 'good' : 'bad'); q.el.querySelector('span').textContent = w[i]; })); }
  };
}

/* ---------- бөлек ойын ---------- */
function cross(g) {
  const list = crossOf(g.test), L = crossLayout(list), right = L.words.map(w => w.w);
  // Үлкен кроссворд бір отырыста бітпейді: әріптер осы браузерде өзі сақталып тұрады, серверге сұраныс кетпейді
  const key = 'oina_cross_' + g.card.id, kept = (() => { try { const z = JSON.parse(localStorage.getItem(key)); return z?.v === g.card.updated + '|' + right.length ? z : null; } catch { return null; } })();
  const st = { f: '', h: 0, ...(g.state || kept || {}) }; let timer = 0;
  const keep = () => { clearTimeout(timer); timer = setTimeout(() => { try { localStorage.setItem(key, JSON.stringify({ v: g.card.updated + '|' + right.length, f: board.dump(), h: st.h })); } catch { /* жабық */ } }, 400); };
  const drop = () => { clearTimeout(timer); try { localStorage.removeItem(key); } catch { /* жабық */ } };
  const count = h('strong', {}), hints = badge('spark', h('span', {}, t('crHints', st.h)), 'hints'), note = h('span', { cls: 'hint', role: 'status' });
  const solved = () => board.words().filter((w, k) => w && plain(w) === plain(right[k])).length;
  const tick = () => { count.textContent = t('crDone', board.words().filter(Boolean).length, right.length); };
  const board = crossBoard({ lat: L.lat, W: L.W, H: L.H, w: L.words.map(({ x, y, d, n, len, c }) => ({ x, y, d, n, len, c })) }, { change: () => { tick(); note.textContent = ''; keep(); }, done: finish });
  function finish() {
    if (g.over || !board.full()) return;
    const bad = board.check(right);
    if (bad) { sfx('bad'); note.textContent = t('crWrong', bad); return; }
    const score = Math.max(0, right.length * 100 - st.h * 15);
    drop(); board.lock(); board.reveal(right); sfx('good');
    g.after(calm() ? 200 : 900, () => g.end(score, [h('h1', {}, t('resT')), h('div', { cls: 'big' }, String(score)), h('p', {}, t('crDone', right.length, right.length) + ' · ' + t('crHints', st.h))]));
  }
  const help = word => { st.h += word ? 3 : 1; hints.lastChild.textContent = t('crHints', st.h); board.open(right, word); board.focus(); };
  g.snapshot = () => ({ f: board.dump(), h: st.h });
  g.render(g.top(), h('div', { cls: 'game-row cr-row' }, count, hints, note, h('div', { cls: 'row' }, h('button', { type: 'button', cls: 'control', 'aria-label': t('crSmall'), title: t('crSmall'), onclick: () => board.zoom(.84) }, icon('minus', 20)), h('button', { type: 'button', cls: 'control', 'aria-label': t('crBig'), title: t('crBig'), onclick: () => board.zoom(1.19) }, icon('plus', 20)),
    btn(t('crCheck'), () => { const bad = board.check(right); note.textContent = bad ? t('crWrong', bad) : t('crClean'); sfx(bad ? 'bad' : 'tick'); board.focus(); }, 'line sm'), btn(t('crLetter'), () => help(false), 'line sm'), btn(t('crWord'), () => help(true), 'line sm'))), board.el);
  if (st.f) requestAnimationFrame(() => { board.load(st.f); tick(); });
  tick(); requestAnimationFrame(() => matchMedia('(pointer:fine)').matches && board.focus());
}
