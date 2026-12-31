'use strict';
/* Сұрақ түрлері. Викторина, жарыс, эфир, тарих пен редактор түрдің ішін білмейді, бәрі осы жердегі функциялар арқылы жүреді:
   pose   сұрақты ойынға дайындайды (араластырады) және жауапсыз көрінісін береді, оны желіге жіберуге болады;
   judge  жауапты бағалайды: f 0..1 (null: сауалнама, баға жоқ), v тарихқа жазылатын код;
   widget экрандағы жауап алаңы; answerView тарихтағы жауап. */
Object.assign(I18N, {
  kind_multi: 'Бірнеше жауап', kind_order: 'Ретке қою', kind_type: 'Сөзін жазу', kind_sort: 'Топтау', kind_cross: 'Кроссворд', kind_poll: 'Пікір сұрау',
  kd_multi: 'Дұрыс жауаптардың бәрін белгілеңіз', kd_order: 'Дұрыс ретімен орналастырыңыз', kd_type: 'Жауабын жазыңыз', kd_sort: 'Әрқайсысын өз тобына салыңыз', kd_cross: 'Сөздерді толтырыңыз', kd_poll: 'Дұрыс не бұрыс жауап жоқ',
  kdCheck: 'Жауап беру', kdUp: 'Жоғары', kdDown: 'Төмен', kdBank: 'Топталмағандар', kdPart: 'Жартылай дұрыс', kdThanks: 'Пікіріңіз қабылданды', kdTyped: 'Жауабыңыз', kdNone: 'Жауап берілмеді', kdWords: '{0} / {1} сөз',
  mediaPic: 'Сұрақ суреті', mediaErr: 'Сурет ашылмады', mediaVideo: 'Сұрақ видеосы'
});
const KINDS = ['mc', 'tf', 'multi', 'type', 'order', 'sort', 'cross', 'poll'];
const kindOf = q => KINDS.includes(q.kind) ? q.kind : 'mc';
const isPick = k => ['mc', 'tf', 'poll'].includes(k);
/** Эфирде мұндай сұрақтарға көбірек уақыт керек */
const KIND_TIME = { type: 1.5, order: 1.5, multi: 1.25, sort: 2, cross: 4 };
const scored = q => kindOf(q) !== 'poll';

/* ---------- мәтінді салыстыру ---------- */
const LOOKS = { a: 'а', b: 'в', c: 'с', e: 'е', h: 'һ', i: 'і', k: 'к', m: 'м', o: 'о', p: 'р', t: 'т', x: 'х', y: 'у', 'ё': 'е' };
/** Латын пернетақтасымен терілген «i» мен кирилл «і» бірдей саналады, егер сөз кириллше болса */
function plain(s) {
  s = String(s ?? '').normalize('NFC').toLowerCase().replace(/[«»"“”„'’`.,!?;:()]+$/g, '').replace(/^[«»"“”„'’`(]+/g, '').replace(/[-–—‑]/g, '-').replace(/\s+/g, ' ').trim();
  return /[а-яәғқңөұүһі]/.test(s) ? s.replace(/[abcehikmoptxyё]/g, c => LOOKS[c]) : s;
}
const number = s => { const m = String(s).trim().replace(/\s/g, '').replace(',', '.').replace(/[−–]/g, '-'); return /^-?\d+(\.\d+)?$/.test(m) ? Number(m) : null; };
const sameText = (a, b) => { const x = number(a), y = number(b); return x !== null && y !== null ? Math.abs(x - y) < 1e-9 : plain(a) !== '' && plain(a) === plain(b); };
const packText = s => '~' + btoa(String.fromCharCode(...new TextEncoder().encode(s.slice(0, 40)))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
const openText = s => { try { return new TextDecoder().decode(Uint8Array.from(atob(s.slice(1).replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0))); } catch { return ''; } };

/* ---------- сұрақ толық па ---------- */
const filled = a => (a || []).map(x => String(x ?? '').trim()).filter(Boolean);
const distinct = a => new Set(a.map(plain)).size === a.length;
/** Сұрақты ойнатуға бола ма? Редактор да, ойын да осыған сүйенеді */
function sound_(q) {
  if (!String(q.text || '').trim() && kindOf(q) !== 'cross') return false;
  const o = filled(q.options);
  switch (kindOf(q)) {
    case 'multi': return o.length >= 3 && distinct(o) && Array.isArray(q.correct) && q.correct.some(i => String(q.options[i] ?? '').trim());
    case 'order': return o.length >= 3;
    case 'type': return filled(q.answers).length >= 1;
    case 'sort': return (q.groups || []).filter(g => g.name.trim() && filled(g.items).length).length >= 2;
    case 'cross': return crossWords(q.words).length >= 2;
    case 'poll': return o.length >= 2;
    default: return new Set(o).size >= 2 && !!String(q.options[q.correct] ?? '').trim();
  }
}

/* ---------- медиа ---------- */
/** Сілтемені тексереді. Файлдың өзі еш жерге көшірілмейді, сондықтан серверге салмақ түспейді */
function mediaFrom(url) {
  let u; try { u = new URL(String(url).trim()); } catch { return null; }
  if (u.protocol !== 'https:') return null;
  const host = u.hostname.replace(/^(www|m)\./, '');
  const yt = host === 'youtu.be' ? u.pathname.slice(1) : /(^|\.)youtube(-nocookie)?\.com$/.test(host) ? u.searchParams.get('v') || (u.pathname.match(/^\/(?:embed|shorts|live)\/([\w-]+)/) || [])[1] : '';
  if (yt && /^[\w-]{11}$/.test(yt)) {
    const sec = v => { const m = String(v || '').match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s?)?$/); return m ? (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0) : 0; };
    const from = sec(u.searchParams.get('t') || u.searchParams.get('start')), to = sec(u.searchParams.get('end'));
    return { t: 'yt', u: yt, ...(from ? { from } : {}), ...(to > from ? { to } : {}) };
  }
  if (/youtu/.test(host)) return null;
  const drive = host === 'drive.google.com' && (u.pathname.match(/\/d\/([\w-]{20,})/)?.[1] || u.searchParams.get('id'));
  if (drive) return { t: 'img', u: 'https://drive.google.com/thumbnail?id=' + drive + '&sz=w1200' };
  return u.href.length <= 600 ? { t: 'img', u: u.href } : null;
}
const goodMedia = m => m && (m.t === 'yt' ? /^[\w-]{11}$/.test(m.u) : m.t === 'img' && /^https:\/\//.test(m.u)) ? m : null;
/** quiet: телефонда видео ойнатылмайды, ол үлкен экранда жүреді */
function mediaEl(m, { play = false, quiet = false } = {}) {
  if (!goodMedia(m) || (m.t === 'yt' && quiet)) return null;
  if (m.t === 'img') { const i = h('img', { cls: 'q-pic', src: m.u, alt: t('mediaPic'), referrerpolicy: 'no-referrer', draggable: 'false', onerror: () => i.replaceWith(h('p', { cls: 'hint' }, t('mediaErr'))) }); return i; }
  const at = new URLSearchParams({ rel: 0, playsinline: 1, ...(play ? { autoplay: 1 } : {}), ...(m.from ? { start: m.from } : {}), ...(m.to ? { end: m.to } : {}) });
  return h('iframe', { cls: 'q-video', src: `https://www.youtube-nocookie.com/embed/${m.u}?${at}`, title: t('mediaVideo'), allow: 'autoplay; encrypted-media; picture-in-picture', allowfullscreen: true, referrerpolicy: 'strict-origin-when-cross-origin' });
}

/* ---------- ойынға дайындау ---------- */
/** fixed: автор жауаптардың ретін өзгертпеуді сұраған */
function pose(q, fixed) {
  const kind = kindOf(q), P = { kind, t: q.text }, all = (q.options || []).map((_, i) => i).filter(i => String(q.options[i]).trim());
  if (goodMedia(q.media)) P.m = q.media;
  if (isPick(kind)) { P.mix = kind === 'tf' || kind === 'poll' || fixed ? all : shuffle(all); P.o = P.mix.map(i => q.options[i]); }
  else if (kind === 'multi') { P.mix = fixed ? all : shuffle(all); P.o = P.mix.map(i => q.options[i]); }
  else if (kind === 'order') {
    // Кездейсоқ дұрыс рет шығып қалса, қайта араластырамыз
    P.mix = shuffle(all); if (P.mix.every((x, k) => x === all[k])) P.mix = [...all.slice(1), all[0]];
    P.o = P.mix.map(i => q.options[i]);
  } else if (kind === 'sort') {
    const items = q.groups.flatMap((g, k) => filled(g.items).map(x => [x, k])); P.mix = shuffle(items.map((_, i) => i));
    P.g = q.groups.map(g => g.name); P.o = P.mix.map(i => items[i][0]);
  } else if (kind === 'cross') { const c = crossLayout(crossWords(q.words)); P.c = { lat: c.lat, W: c.W, H: c.H, w: c.words.map(({ x, y, d, n, len, c }) => ({ x, y, d, n, len, c })) }; }
  return P;
}
/** Желіге шығатын көрінісі: араластыру кілті де, жауап та жоқ */
const poseOpen = ({ mix, ...P }) => P;

/** Келген жауапты тексеріп, бір қалыпқа келтіреді. null: мұндай жауап болмайды */
function cleanAnswer(P, a) {
  const n = P.o?.length || 0, idx = x => Number.isInteger(x) && x >= 0 && x < n;
  if (isPick(P.kind)) return idx(a) ? a : null;
  if (P.kind === 'type') return typeof a === 'string' && a.trim() ? a.trim().slice(0, 40) : null;
  if (!Array.isArray(a)) return null;
  if (P.kind === 'multi') { const s = [...new Set(a)]; return s.length && s.every(idx) ? s.sort((x, y) => x - y) : null; }
  if (P.kind === 'order') return a.length === n && new Set(a).size === n && a.every(idx) ? a : null;
  if (P.kind === 'sort') return a.length === n && a.every(g => Number.isInteger(g) && g >= -1 && g < P.g.length) ? a : null;
  if (P.kind === 'cross') return a.length === P.c.w.length && a.every((s, k) => typeof s === 'string' && s.length <= P.c.w[k].len) ? a : null;
  return null;
}
const sortKey = q => q.groups.flatMap((g, k) => filled(g.items).map(() => k));
/** f: 1 толық дұрыс, 0 мен 1 арасы жартылай. a: cleanAnswer арқылы өткен жауап не null */
function judge(q, P, a) {
  if (a === null || a === undefined) return { f: P.kind === 'poll' ? null : 0, v: '-1' };
  if (P.kind === 'poll') return { f: null, v: String(P.mix[a]) };
  if (isPick(P.kind)) return { f: P.mix[a] === q.correct ? 1 : 0, v: String(P.mix[a]) };
  if (P.kind === 'multi') {
    // Әр дұрыс белгі қосады, әр қате белгі шегереді: бәрін белгілеп шығу пайда бермейді
    const got = a.map(i => P.mix[i]).sort((x, y) => x - y), right = q.correct.filter(i => P.mix.includes(i)), hit = got.filter(i => right.includes(i)).length;
    return { f: Math.max(0, (hit - (got.length - hit)) / right.length), v: got.join('.') };
  }
  if (P.kind === 'order') { const seq = a.map(i => P.mix[i]), sure = [...P.mix].sort((x, y) => x - y); return { f: seq.filter((x, k) => x === sure[k]).length / seq.length, v: seq.join('.') }; }
  if (P.kind === 'type') return { f: filled(q.answers).some(x => sameText(x, a)) ? 1 : 0, v: packText(a) };
  if (P.kind === 'sort') { const key = sortKey(q), back = []; P.mix.forEach((i, k) => { back[i] = a[k]; }); return { f: back.filter((g, i) => g === key[i]).length / back.length, v: back.map(g => g < 0 ? 'x' : g).join('.') }; }
  const words = crossLayout(crossWords(q.words)).words, hit = words.map((w, k) => plain(a[k]) === plain(w.w) ? 1 : 0);
  return { f: hit.reduce((x, y) => x + y, 0) / words.length, v: '%' + hit.join('') };
}
/** Дұрыс жауап, экранда көрсетуге дайын түрде (араласқан ретпен) */
function solution(q, P) {
  if (P.kind === 'poll') return {};
  if (isPick(P.kind)) return { key: P.mix.indexOf(q.correct) };
  if (P.kind === 'multi') return { keys: P.mix.map((i, k) => q.correct.includes(i) ? k : -1).filter(k => k >= 0) };
  if (P.kind === 'order') return { seq: P.mix.map((i, k) => [i, k]).sort((a, b) => a[0] - b[0]).map(x => x[1]) };
  if (P.kind === 'type') return { answers: filled(q.answers).filter((x, i, a) => a.findIndex(y => sameText(x, y)) === i) };
  if (P.kind === 'sort') { const key = sortKey(q); return { to: P.mix.map(i => key[i]) }; }
  return { words: crossLayout(crossWords(q.words)).words.map(w => w.w) };
}
/** Жартылай дұрыс жауаптың ұпайы толық жауаптан әрдайым аз болады */
const partOf = f => f === null || f < .34 ? 0 : f;

/* ---------- мәтіндегі бос орын ---------- */
const GAP = /_{3,}/;
/** «___» орнына бос орын сызылады, ол жазылған сөзбен бірге толады */
function gapText(text, word) {
  if (!GAP.test(text)) return rich(text);
  return h('span', { cls: 'rich' }, String(text).split(GAP).flatMap((p, i) => [i ? h('span', { cls: 'gap' + (word ? ' full' : '') }, word || '') : null, rich(p)]));
}

/* ---------- жауап алаңдары ---------- */
/** Сұрыптауға ортақ сүйреу: саусақпен де, тышқанмен де жүреді. drop(нысана) шақырылады */
function draggable(el, { targets, drop, tap }) {
  let from = null, ghost = null, over = null;
  const clear = () => { ghost?.remove(); over?.classList.remove('target'); el.classList.remove('lifted'); from = ghost = over = null; };
  el.addEventListener('pointerdown', e => { if (e.button || !e.isPrimary || el.disabled || e.target.closest('.mini')) return; from = { x: e.clientX, y: e.clientY, id: e.pointerId }; el.setPointerCapture(e.pointerId); });
  el.addEventListener('pointermove', e => {
    if (!from || from.id !== e.pointerId) return;
    const dx = e.clientX - from.x, dy = e.clientY - from.y;
    if (!ghost) {
      if (Math.hypot(dx, dy) < 7) return;
      const r = el.getBoundingClientRect(); ghost = el.cloneNode(true); ghost.classList.add('ghost'); ghost.style.cssText += `;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
      ghost.setAttribute('aria-hidden', 'true'); ($app.querySelector('dialog[open]') || $app).append(ghost); el.classList.add('lifted');
    }
    ghost.style.transform = `translate(${dx}px,${dy}px) rotate(1.6deg)`;
    const at = document.elementsFromPoint(e.clientX, e.clientY).map(x => targets().find(z => z === x || z.contains(x))).find(z => z && z !== el);
    if (at !== over) { over?.classList.remove('target'); over = at || null; over?.classList.add('target'); }
  });
  el.addEventListener('pointerup', e => { if (!from) return; const to = over, moved = !!ghost; clear(); if (moved) { if (to) drop(to, e); el.dataset.moved = '1'; setTimeout(() => delete el.dataset.moved); } });
  el.addEventListener('pointercancel', clear);
  el.addEventListener('click', e => { if (!el.dataset.moved && !e.target.closest('.mini')) tap?.(e); });
}
/** P: pose нәтижесі. on.change() толтырылғанда, on.submit() Enter басылғанда шақырылады.
    Қайтарады: { el, get(), lock(), show(sol, answer) } */
function widget(P, on = {}) {
  return ({ multi: multiBox, order: orderBox, type: typeBox, sort: sortBox, cross: crossBox })[P.kind](P, on);
}
const stampOn = (e, ok) => { e.classList.add(ok ? 'right' : 'wrong'); if (!e.querySelector('.verdict')) e.append(h('i', { cls: 'verdict' }, icon(ok ? 'tick' : 'close', 20))); };

function multiBox(P, on) {
  const set = new Set(), btns = P.o.map((x, k) => h('button', { type: 'button', cls: 'ans check-ans', role: 'checkbox', 'aria-checked': 'false', style: '--i:' + k, onclick: () => { set.has(k) ? set.delete(k) : set.add(k); btns[k].setAttribute('aria-checked', String(set.has(k))); on.change?.(); } }, h('b', {}, icon('tick', 22)), rich(x)));
  return { el: h('div', { cls: 'answers multi' }, btns), get: () => set.size ? [...set].sort((a, b) => a - b) : null, lock: a => { btns.forEach((b, k) => { b.disabled = true; if (a) b.setAttribute('aria-checked', String(a.includes(k))); }); },
    show(sol, a) { this.lock(a); btns.forEach((b, k) => { const right = sol.keys.includes(k), mine = a?.includes(k); if (right) stampOn(b, true); else if (mine) stampOn(b, false); else b.classList.add('sunk'); if (right && a && !mine) b.classList.add('missed'); }); },
    key: e => { const k = Number(e.key) - 1; if (k >= 0 && k < btns.length) btns[k].click(); } };
}
function orderBox(P, on) {
  let seq = P.o.map((_, i) => i), dead = false, moved = false;
  const box = h('ol', { cls: 'order' });
  const rows = P.o.map((x, k) => {
    const step = (d, label, glyph) => h('button', { type: 'button', cls: 'mini', 'aria-label': t(label) + ': ' + x, onclick: () => move(k, seq.indexOf(k) + d, true) }, icon(glyph, 18));
    const li = h('li', { cls: 'order-row' }, h('b', {}), rich(x), h('span', { cls: 'order-acts' }, step(-1, 'kdUp', 'up'), step(1, 'kdDown', 'down')));
    draggable(li, { targets: () => dead ? [] : rows, drop: to => move(k, seq.indexOf(rows.indexOf(to))) });
    return li;
  });
  function move(k, to, focus) {
    if (dead || to < 0 || to >= seq.length || to === seq.indexOf(k)) return;
    const was = rows.map(r => r.offsetTop);
    seq.splice(seq.indexOf(k), 1); seq.splice(to, 0, k); draw(); moved = true; on.change?.(); sfx('tap');
    if (!calm() && box.animate) rows.forEach((r, i) => { const d = was[i] - r.offsetTop; if (d) r.animate([{ transform: `translateY(${d}px)` }, { transform: 'none' }], { duration: 240, easing: 'cubic-bezier(.3,1.2,.4,1)' }); });
    if (focus) rows[k].querySelectorAll('.mini')[to === 0 ? 1 : 0].focus({ preventScroll: true });
  }
  const draw = () => { box.replaceChildren(...seq.map(k => rows[k])); seq.forEach((k, i) => { rows[k].firstChild.textContent = String(i + 1); const [a, b] = rows[k].querySelectorAll('.mini'); a.disabled = i === 0; b.disabled = i === seq.length - 1; }); };
  draw();
  return { el: box, get: () => [...seq], draft: () => moved ? [...seq] : null, lock: a => { dead = true; if (a) { seq = [...a]; draw(); } box.classList.add('dead'); rows.forEach(r => r.querySelectorAll('.mini').forEach(b => { b.disabled = true; })); },
    show(sol, a) { this.lock(a); if (a) seq.forEach((k, i) => stampOn(rows[k], sol.seq[i] === k)); const fix = sol.seq.some((k, i) => seq[i] !== k); if (fix || !a) box.after(h('div', { cls: 'solved' }, h('small', {}, t('correctIs')), h('ol', {}, sol.seq.map(k => h('li', {}, rich(P.o[k])))))); } };
}
function typeBox(P, on) {
  const i = h('input', { cls: 'type-in', maxlength: 40, autocomplete: 'off', autocapitalize: 'none', autocorrect: 'off', spellcheck: 'false', enterkeyhint: 'done', placeholder: t('kd_type'), 'aria-label': t('kdTyped'), oninput: () => { on.type?.(i.value.trim()); on.change?.(); }, onkeydown: e => { if (e.key === 'Enter' && i.value.trim()) { e.preventDefault(); on.submit?.(); } } });
  const box = h('div', { cls: 'type-box' }, i);
  return { el: box, get: () => i.value.trim() || null, focus: () => i.focus({ preventScroll: true }), lock: a => { i.disabled = true; if (a) i.value = a; },
    show(sol, a, ok) { this.lock(a); box.classList.add(ok ? 'right' : 'wrong'); if (!ok) box.after(h('div', { cls: 'solved' }, h('small', {}, t('correctIs')), h('p', {}, sol.answers.flatMap((x, k) => [k ? h('i', {}, ', ') : null, rich(x)])))); } };
}
function sortBox(P, on) {
  const place = P.o.map(() => -1); let held = null, dead = false;
  const bank = h('div', { cls: 'sort-bank', 'aria-label': t('kdBank') }), bins = P.g.map((name, g) => h('section', { cls: 'bin', style: `--field:${['#ffe18c', '#c6ecd8', '#ffc6ae', '#c6ddfb'][g]}` }, h('button', { type: 'button', cls: 'bin-name', onclick: () => held !== null && put_(held, g) }, rich(name)), h('div', { cls: 'bin-in' })));
  const chips = P.o.map((x, k) => { const c = h('button', { type: 'button', cls: 'chip', 'aria-pressed': 'false' }, rich(x)); draggable(c, { targets: () => dead ? [] : [...bins, bank], drop: to => put_(k, bins.indexOf(to)), tap: () => { if (dead) return; if (place[k] >= 0 && held === null) return put_(k, -1); hold(held === k ? null : k); } }); return c; });
  const hold = k => { held = k; chips.forEach((c, i) => c.setAttribute('aria-pressed', String(i === k))); el.classList.toggle('holding', k !== null); };
  function put_(k, g) { if (dead) return; place[k] = g; (g < 0 ? bank : bins[g].lastChild).append(chips[k]); hold(null); sfx('tap'); on.change?.(); }
  for (const b of bins) b.addEventListener('click', e => { if (held !== null && !e.target.closest('.bin-name,.chip')) put_(held, bins.indexOf(b)); });
  const el = h('div', { cls: 'sort' }, bank, h('div', { cls: 'bins' }, bins)); bank.append(...chips);
  return { el, get: () => place.every(g => g >= 0) ? [...place] : null, draft: () => place.some(g => g >= 0) ? [...place] : null, lock: a => { if (a) a.forEach((g, k) => put_(k, g)); dead = true; hold(null); chips.forEach(c => { c.disabled = true; }); },
    show(sol, a) { this.lock(a); chips.forEach((c, k) => { const ok = place[k] === sol.to[k]; stampOn(c, ok); if (!ok) c.append(h('small', {}, icon('arrow', 13), rich(P.g[sol.to[k]]))); }); } };
}
function crossBox(P, on) {
  const b = crossBoard(P.c, { mini: true, change: on.change, done: on.change });
  return { el: b.el, get: () => b.words().some(Boolean) ? b.words() : null, focus: b.focus, lock: a => { if (a) b.fill(a); b.lock(); }, show(sol, a) { this.lock(a); b.reveal(sol.words); } };
}

/* ---------- тарихтағы жауап ---------- */
/** Тарихтағы кодты сұрақпен салыстырады */
function readAnswer(q, v) {
  const kind = kindOf(q); v = String(v);
  if (kind === 'poll') return { ok: true, f: null, none: v === '-1' };
  if (v === '-1') return { ok: false, f: 0, none: true };
  if (isPick(kind)) return { ok: Number(v) === q.correct, f: Number(v) === q.correct ? 1 : 0 };
  const list = v.split('.').map(Number);
  let f = 0;
  if (kind === 'multi') { const hit = list.filter(i => q.correct.includes(i)).length; f = Math.max(0, (2 * hit - list.length) / q.correct.length); }
  if (kind === 'order') { const sure = q.options.map((_, i) => i).filter(i => String(q.options[i]).trim()); f = list.filter((x, k) => x === sure[k]).length / list.length; }
  if (kind === 'type') f = filled(q.answers).some(x => sameText(x, openText(v))) ? 1 : 0;
  if (kind === 'sort') { const key = sortKey(q); f = v.split('.').filter((g, i) => Number(g) === key[i]).length / key.length; }
  if (kind === 'cross') f = [...v.slice(1)].filter(c => c === '1').length / Math.max(1, v.length - 1);
  return { ok: f === 1, f };
}
const listOf = a => h('span', { cls: 'said' }, a.map(x => h('span', {}, rich(x))));
const ownAnswer = (q, v) => {
  const kind = kindOf(q); v = String(v);
  if (v === '-1') return t('kdNone');
  if (isPick(kind)) return rich(q.options[Number(v)] ?? '');
  if (kind === 'type') return openText(v);
  if (kind === 'sort') { const items = q.groups.flatMap(g => filled(g.items)); return listOf(v.split('.').map((g, i) => `${items[i]}: ${q.groups[g]?.name ?? '–'}`)); }
  if (kind === 'cross') return t('kdWords', [...v.slice(1)].filter(c => c === '1').length, v.length - 1);
  return listOf(v.split('.').map(i => q.options[i] ?? ''));
};
function trueAnswer(q) {
  const kind = kindOf(q);
  if (kind === 'poll') return null;
  if (isPick(kind)) return rich(q.options[q.correct]);
  if (kind === 'multi') return listOf(q.correct.map(i => q.options[i]));
  if (kind === 'order') return h('ol', { cls: 'said' }, filled(q.options).map(x => h('li', {}, rich(x))));
  if (kind === 'type') return listOf(filled(q.answers));
  if (kind === 'sort') return h('span', { cls: 'said' }, q.groups.map(g => h('span', {}, h('b', {}, rich(g.name)), ': ', filled(g.items).join(', '))));
  return listOf(crossWords(q.words).map(w => w.w));
}
/** Карточкаға не жұпқа жарайтын қысқа жауап. Жоқ болса, бос жол */
const shortAnswer = q => { const k = kindOf(q); return k === 'mc' ? q.options[q.correct] : k === 'type' ? filled(q.answers)[0] || '' : k === 'multi' ? q.correct.map(i => q.options[i]).join(', ') : k === 'order' ? filled(q.options).join(' → ') : ''; };

/* ---------- сұрақтарды таңдау (банк) ---------- */
const PLAY = { draw: 0, order: 'mix', options: true, fresh: true, even: false, sec: 20, answers: 'each', goal: 0 };
const playOf = test => ({ ...PLAY, ...(test.play || {}) });
const seenBox = { get(id) { try { return JSON.parse(localStorage.getItem('oina_seen') || '{}')[id] || []; } catch { return []; } }, add(id, list, all) { try { const z = JSON.parse(localStorage.getItem('oina_seen') || '{}'), was = new Set([...(z[id] || []), ...list]); delete z[id]; z[id] = was.size >= all ? list : [...was]; const keys = Object.keys(z); if (keys.length > 40) delete z[keys[0]]; localStorage.setItem('oina_seen', JSON.stringify(z)); } catch { /* жабық */ } } };
/** Банктен керек санын алады. fresh: бұрын түспегендері алдымен; even: әр тақырыптан тең */
function drawQuestions(test, { can = () => true, seen = [], play = playOf(test) } = {}) {
  let all = test.questions.map((_, i) => i).filter(i => can(test.questions[i]));
  const n = play.draw > 0 ? Math.min(play.draw, all.length) : all.length;
  if (n < all.length) {
    const old = new Set(play.fresh ? seen : []), sorted = shuffle(all).sort((a, b) => old.has(a) - old.has(b));
    if (play.even) {
      const by = new Map(); for (const i of sorted) { const k = (test.questions[i].tag || '').trim().toLowerCase(); by.has(k) ? by.get(k).push(i) : by.set(k, [i]); }
      const lines = shuffle([...by.values()]), got = [];
      for (let r = 0; got.length < n; r++) for (const l of lines) if (l[r] !== undefined && got.length < n) got.push(l[r]);
      all = got;
    } else all = sorted.slice(0, n);
  }
  return play.order === 'fixed' ? all.sort((a, b) => a - b) : shuffle(all);
}

/* ---------- бір қалыпқа келтіру ---------- */
const text_ = (v, n) => v === undefined || v === null ? '' : String(v).slice(0, n);
/** Файлдан, ЖИ-ден не басқа тесттен келген сұрақты редактор күтетін түрге келтіреді */
function tidyQuestion(q, lang = 'kk') {
  const o = (Array.isArray(q.options) ? q.options : []).map(x => text_(x, 300)), yes = o.length >= 2 && TF_YES.test(o[0]) && TF_NO.test(o[1]) && filled(o).length === 2;
  const kind = q.kind === undefined && yes ? 'tf' : kindOf(q), z = { ...(kind === 'mc' ? {} : { kind }), text: text_(q.text, 1000) };
  if (kind === 'tf') Object.assign(z, { options: yes ? o.slice(0, 2) : [...(TF[lang] || TF.kk)], correct: Number(q.correct) ? 1 : 0 });
  else if (kind === 'mc') Object.assign(z, { options: o.slice(0, 6), correct: Number(q.correct) || 0 });
  else if (kind === 'multi') Object.assign(z, { options: o.slice(0, 8), correct: (Array.isArray(q.correct) ? q.correct : [q.correct]).map(Number).filter(i => i >= 0 && i < o.length) });
  else if (kind === 'order' || kind === 'poll') z.options = o.slice(0, 8);
  else if (kind === 'type') z.answers = (Array.isArray(q.answers) ? q.answers : []).map(x => text_(x, 40)).slice(0, 10);
  else if (kind === 'sort') z.groups = (Array.isArray(q.groups) ? q.groups : []).slice(0, 4).map(g => ({ name: text_(g?.name, 60), items: (Array.isArray(g?.items) ? g.items : []).map(x => text_(x, 80)).slice(0, 8) }));
  else z.words = (Array.isArray(q.words) ? q.words : []).slice(0, 20).map(x => ({ w: text_(x?.w, 24), c: text_(x?.c, 200) }));
  z.explanation = text_(q.explanation, 1000);
  if (q.simple) z.simple = text_(q.simple, 1000);
  if (q.tag) z.tag = text_(q.tag, 40);
  if (goodMedia(q.media)) z.media = { t: q.media.t, u: String(q.media.u), ...(q.media.from ? { from: Number(q.media.from) } : {}), ...(q.media.to ? { to: Number(q.media.to) } : {}) };
  if (q.doubt) z.doubt = true;
  return z;
}
function blankOf(kind, lang = 'kk') {
  const z = { ...(kind === 'mc' ? {} : { kind }), text: '', explanation: '' };
  return { ...z, ...({ mc: () => ({ options: ['', '', '', ''], correct: 0 }), tf: () => ({ options: [...(TF[lang] || TF.kk)], correct: 0 }), multi: () => ({ options: ['', '', '', ''], correct: [] }), order: () => ({ options: ['', '', '', ''] }), poll: () => ({ options: ['', '', '', ''] }), type: () => ({ answers: [''] }), sort: () => ({ groups: [{ name: '', items: [] }, { name: '', items: [] }] }), cross: () => ({ words: [] }) })[kind]() };
}
/** Түрін ауыстырғанда жазылған мәтін жоғалмайды */
function convert(q, kind, lang) {
  const z = { ...blankOf(kind, lang), text: q.text, explanation: q.explanation, ...(q.simple ? { simple: q.simple } : {}), ...(q.media ? { media: q.media } : {}), ...(q.tag ? { tag: q.tag } : {}) };
  const from = kindOf(q), list = from === 'tf' ? [] : filled(q.options), right = from === 'mc' ? filled([q.options[q.correct]]) : from === 'multi' ? q.correct.map(i => q.options[i]) : from === 'type' ? filled(q.answers) : [];
  const pad = a => [...a, '', '', '', ''].slice(0, Math.max(4, a.length));
  if (['mc', 'multi', 'order', 'poll'].includes(kind) && (list.length || right.length)) { z.options = pad(list.length ? list : right); if (kind === 'mc') z.correct = Math.max(0, z.options.indexOf(right[0])); if (kind === 'multi') z.correct = right.map(x => z.options.indexOf(x)).filter(i => i >= 0); }
  if (kind === 'type' && right.length) z.answers = right.map(x => x.slice(0, 40));
  return z;
}
const isBlank = q => !String(q.text || '').trim() && !(kindOf(q) !== 'tf' && filled(q.options).length) && !filled(q.answers).length && !(q.groups || []).some(g => g.name.trim() || filled(g.items).length) && !(q.words || []).length;
