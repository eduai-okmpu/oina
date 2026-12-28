'use strict';
/* ---------- основа ---------- */
const $app = document.getElementById('app');
const SUBJ = ['physics','math','informatics','chemistry','biology','geography','history','kazakh','russian','english','other'];
const COLOR = { physics:'#1f3f8f', math:'#c33f35', informatics:'#1f7a5c', chemistry:'#7a3b78', biology:'#4a6b1c', geography:'#0f6a7d',
  history:'#8a5200', kazakh:'#0f6a7d', russian:'#7a3b78', english:'#c33f35', other:'#41506b' };
const MODE_C = { quiz:'#1f3f8f', pairs:'#f3b52f', race:'#c33f35' };
const store = {
  get(k) { try { return sessionStorage.getItem(k) || localStorage.getItem(k); } catch { return null; } },
  set(k, v, keep) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); (keep ? localStorage : sessionStorage).setItem(k, v); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch {} }
};
let lang = store.get('oina_lang') === 'ru' ? 'ru' : 'kk';
let user = null, token = store.get('oina_token');
try { user = JSON.parse(store.get('oina_user')); } catch {}
if (!token) user = null;
let draft = null;      // незаконченный тест в редакторе
let stopGame = null;   // останавливает таймеры при уходе со страницы
let view = 0;          // номер открытой страницы: ответы для старой страницы отбрасываются

function t(k, ...a) {
  const s = I18N[k] ? I18N[k][lang === 'ru' ? 1 : 0] : k;
  return s.replace(/\{(\d)\}/g, (_, i) => a[i]);
}
function h(tag, props, ...kids) {
  const e = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v === undefined || v === null || v === false) continue;
    if (k.startsWith('on')) e.addEventListener(k.slice(2), v);
    else if (k === 'style') e.style.cssText = v;
    else if (k === 'value') e.value = v;
    else if (k === 'checked') e.checked = v;
    else e.setAttribute(k === 'cls' ? 'class' : k, v === true ? '' : v);
  }
  e.append(...kids.flat(9).filter(x => x !== null && x !== undefined && x !== false));
  return e;
}
/** Текст с формулами между $. Дроби всегда в два этажа. */
function rich(text) {
  const box = h('span', { cls: 'rich' });
  String(text).split(/(\$[^$]+\$)/).forEach(p => {
    if (/^\$[^$]+\$$/.test(p) && window.katex) {
      const s = h('span');
      katex.render('\\displaystyle ' + p.slice(1, -1), s, { throwOnError: false, trust: false });
      box.append(s);
    } else if (p) box.append(p);
  });
  return box;
}
let toastTimer;
function toast(m) {
  const e = document.getElementById('toast');
  e.textContent = m; e.className = 'on';
  clearTimeout(toastTimer); toastTimer = setTimeout(() => e.className = '', 4000);
}
const errText = e => t(I18N['e_' + e.code] ? 'e_' + e.code : 'e_server');
function fail(code) { const e = new Error(code); e.code = code; return e; }

async function api(action, data = {}) {
  let r;
  try {
    // Без заголовков: так запрос остаётся «простым», и браузер не шлёт предварительную проверку CORS
    r = await (await fetch(window.OINA_API, { method: 'POST', body: JSON.stringify({ action, token, ...data }) })).json();
  } catch { throw fail('net'); }
  if (!r.ok) {
    if (r.code === 'auth') { signOut(); go('login'); }
    throw fail(r.code);
  }
  return r;
}
/** Пароль не покидает браузер: наружу уходит ключ PBKDF2. */
async function passKey(login, password) {
  if (password.length < 8) throw fail('pass');
  const enc = new TextEncoder();
  const base = await crypto.subtle.importKey('raw', enc.encode(password.normalize('NFC')), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', iterations: 600000,
    salt: enc.encode('oina:v1:' + login.trim().toLowerCase()) }, base, 256);
  return [...new Uint8Array(bits)].map(b => b.toString(16).padStart(2, '0')).join('');
}
function signIn(r, keep) {
  token = r.token; user = r.user;
  store.set('oina_token', token, keep); store.set('oina_user', JSON.stringify(user), keep);
}
function signOut() { token = null; user = null; draft = null; store.del('oina_token'); store.del('oina_user'); drawTop(); }
const go = p => { if (location.hash === '#/' + p) route(); else location.hash = '#/' + p; };
const shuffle = a => { a = [...a]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const btn = (label, on, cls = '') => h('button', { cls: 'btn ' + cls, type: 'button', onclick: on }, label);
const link = (label, to, cls = '') => h('a', { cls: 'btn ' + cls, href: '#/' + to }, label);
/** Кнопка с запросом: блокируется на время работы и показывает ошибку. */
async function busy(b, fn, label) {
  const old = [...b.childNodes];
  b.disabled = true; b.replaceChildren(label || t('wait'));
  try { return await fn(); } catch (e) { if (!e.code) console.error(e); toast(errText(e)); }
  finally { b.disabled = false; b.replaceChildren(...old); }
}
async function copy(text) {
  try { await navigator.clipboard.writeText(text); }
  catch { const a = h('textarea', { value: text }); document.body.append(a); a.select(); document.execCommand('copy'); a.remove(); }
  toast(t('copied'));
}
function saveFile(name, text, type) {
  const a = h('a', { href: URL.createObjectURL(new Blob([text], { type })), download: name });
  document.body.append(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(a.href), 5000);
}

/* ---------- рисунки: лунки и камешки тоғызқұмалақ ---------- */
const NS = 'http://www.w3.org/2000/svg';
function s(tag, a, ...kids) {
  const e = document.createElementNS(NS, tag);
  for (const k in a) if (k.startsWith('on')) e.addEventListener(k.slice(2), a[k]); else e.setAttribute(k, a[k]);
  e.append(...kids); return e;
}
/** Обложка: один камешек на вопрос, до 45, по пять в лунке. */
function cover(c) {
  const color = COLOR[c.subject] || COLOR.other, svg = s('svg', { viewBox: '0 0 260 90', class: 'cover', 'aria-hidden': 'true' });
  svg.append(s('rect', { width: 260, height: 90, fill: color }));
  let seed = [...c.id].reduce((a, x) => a * 31 + x.charCodeAt(0) >>> 0, 7);
  const spare = ['#f3b52f', '#fff', '#ff9b8c', '#a8dccb'].filter((_, i) => i !== seed % 4);
  let left = Math.min(45, c.questions);
  for (let p = 0; p < 9; p++) {
    const x = 26 + p * 26;
    svg.append(s('rect', { x: x - 10, y: 11, width: 20, height: 68, rx: 10, fill: '#000', opacity: .24 }));
    for (let i = 0; i < 5 && left > 0; i++, left--) {
      seed = seed * 1103515245 + 12345 >>> 0;
      svg.append(s('circle', { cx: x, cy: 69 - i * 12, r: 5.4, fill: spare[(seed >>> 16) % 3] }));
    }
  }
  return svg;
}
/** Доска на главной: по лунке можно нажать, и камешки разойдутся, как в настоящей игре. */
function board() {
  const pits = Array(18).fill(9), cols = ['#f3b52f', '#fff', '#ff9b8c', '#a8dccb'];
  const svg = s('svg', { viewBox: '0 0 560 250', class: 'board', 'aria-hidden': 'true' });
  const at = i => i < 9 ? [38 + i * 60.5, 186] : [38 + (17 - i) * 60.5, 64];
  function draw() {
    svg.replaceChildren(s('rect', { width: 560, height: 250, rx: 18, fill: '#2f55b5' }), ...pits.map((n, i) => {
      const [x, y] = at(i);
      const g = s('g', { class: 'pit', onclick: () => sow(i) }, s('ellipse', { cx: x, cy: y, rx: 25, ry: 52, fill: '#16306f' }));
      for (let k = 0; k < Math.min(n, 18); k++) {
        g.append(s('circle', { cx: x - 8 + (k % 2) * 16, cy: y + 36 - Math.floor(k / 2) * (n > 10 ? 9 : 17), r: 7, fill: cols[(i * 5 + k * 3 + (k >> 2)) % 4] }));
      }
      return g;
    }));
  }
  function sow(i) {
    let n = pits[i];
    if (!n) return;
    pits[i] = 0;
    if (n > 1) { pits[i] = 1; n--; }
    while (n--) { i = (i + 1) % 18; pits[i]++; }
    draw();
  }
  draw();
  return svg;
}

/* ---------- шапка и маршруты ---------- */
function drawTop() {
  const p = location.hash.slice(2).split('/')[0];
  const a = (to, k) => h('a', { href: '#/' + to, 'aria-current': p === to ? 'page' : null }, t(k));
  document.documentElement.lang = lang;
  const mark = s('svg', { viewBox: '0 0 32 32', 'aria-hidden': 'true' }, s('circle', { cx: 10, cy: 10, r: 6, fill: '#f3b52f' }),
    s('circle', { cx: 23, cy: 11, r: 6, fill: '#fff' }), s('circle', { cx: 16, cy: 23, r: 6, fill: '#ff9b8c' }));
  document.getElementById('top').replaceChildren(h('div', { cls: 'wrap' },
    h('a', { cls: 'logo', href: '#/' }, mark, 'Ойна'),
    h('nav', {}, a('', 'catalog'), user && a('my', 'mine'), user && a('saves', 'saves')),
    h('div', { cls: 'who' },
      h('button', { type: 'button', lang: lang === 'ru' ? 'kk' : 'ru', onclick: () => {
        if (stopGame) return toast(lang === 'ru' ? 'Сначала закончите игру' : 'Алдымен ойынды аяқтаңыз');
        lang = lang === 'ru' ? 'kk' : 'ru'; store.set('oina_lang', lang, true); route();
      } }, lang === 'ru' ? 'Қазақша' : 'Русский'),
      user ? h('a', { href: '#/account' }, user.name.length > 16 ? user.name.slice(0, 15) + '…' : user.name) : h('a', { href: '#/login' }, t('enter')))));
}
const PAGES = { '': home, my, saves: savesPage, login: loginPage, register: registerPage, recover: recoverPage, account, new: newPage, edit: editPage, test: testPage, play: playPage };
const PRIVATE = ['my', 'saves', 'account', 'new', 'edit'];
let afterLogin = '';
async function route() {
  if (stopGame) { stopGame(); stopGame = null; }
  const id = ++view;
  let [p, ...rest] = location.hash.slice(2).split('/');
  if (!Object.hasOwn(PAGES, p)) p = '';
  if (PRIVATE.includes(p) && !user) { afterLogin = location.hash.slice(2); return go('login'); }
  drawTop();
  $app.replaceChildren(h('p', { cls: 'load' }, t('loading')));
  document.title = 'Ойна';
  const show = (...k) => { if (id === view) { $app.replaceChildren(...k.flat().filter(Boolean)); scrollTo(0, 0); } return id === view; };
  try { await PAGES[p](show, ...rest); } catch (e) {
    if (!e.code) console.error(e);
    if (e.code !== 'auth') show(h('div', { cls: 'wrap page' }, h('div', { cls: 'empty' }, h('p', {}, errText(e)), btn(t('retry'), route))));
  }
  if (id === view) $app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (draft && draft.dirty) e.preventDefault(); });

/* ---------- каталог ---------- */
const size = c => t('nQ', c.questions);
function cardEl(c, tools) {
  return h('article', { cls: 'card' },
    h('a', { href: '#/test/' + c.id }, cover(c), h('div', { cls: 'body' }, h('h3', {}, rich(c.title)),
      h('p', {}, t('s_' + c.subject) + (c.grade ? ', ' + t('gr', c.grade) : '')), h('p', { cls: 'hint' }, size(c)),
      !tools && h('p', { cls: 'hint by' }, t('author', c.author)))), tools);
}
const subjectSelect = (v, all) => h('select', {}, all && h('option', { value: '' }, t('allSubj')),
  SUBJ.map(x => h('option', { value: x, selected: x === v }, t('s_' + x))));
const gradeSelect = (v, empty) => h('select', {}, h('option', { value: '' }, t(empty)),
  Array.from({ length: 11 }, (_, i) => h('option', { value: String(i + 1), selected: String(i + 1) === v }, t('gr', i + 1))));

async function home(show) {
  const find = h('input', { type: 'search', placeholder: t('search'), 'aria-label': t('search') });
  const subj = subjectSelect('', true), gr = gradeSelect('', 'allGr');
  subj.setAttribute('aria-label', t('subject')); gr.setAttribute('aria-label', t('grade'));
  const out = h('div', {}, h('p', { cls: 'load' }, t('loading')));
  show(h('section', { cls: 'hero' }, h('div', { cls: 'wrap' },
    h('div', {}, h('h1', {}, t('heroT')), h('p', {}, t('heroP')), link(t('create'), 'new', 'warm')), board())),
    h('div', { cls: 'wrap' }, h('div', { cls: 'filters' }, find, subj, gr), out));
  let tests;
  const load = async () => {
    try { tests = (await api('list')).tests; draw(); }
    catch (e) { out.replaceChildren(h('div', { cls: 'empty' }, h('p', {}, errText(e)), btn(t('retry'), load))); }
  };
  const draw = () => {
    if (!tests) return;
    const w = find.value.trim().toLowerCase();
    const l = tests.filter(c => (!w || (c.title + ' ' + c.author + ' ' + c.owner + ' ' + c.id).toLowerCase().includes(w)) &&
      (!subj.value || c.subject === subj.value) && (!gr.value || c.grade === gr.value));
    out.replaceChildren(l.length ? h('div', { cls: 'grid' }, l.map(c => cardEl(c)))
      : h('div', { cls: 'empty' }, h('p', {}, t(tests.length ? 'notFoundList' : 'noTests')), !tests.length && link(t('create'), 'new')));
  };
  find.oninput = subj.onchange = gr.onchange = draw;
  await load();
}

/* ---------- вход и регистрация ---------- */
function field(label, props, hint) { const i = h('input', props); return [h('label', {}, label, i, hint && h('span', { cls: 'hint' }, hint)), i]; }
function formPage(show, title, kids, button, submit, foot) {
  const err = h('p', { cls: 'err', role: 'alert' }), b = h('button', { cls: 'btn' }, button);
  show(h('div', { cls: 'wrap page' }, h('form', { cls: 'panel form', onsubmit: async e => {
    e.preventDefault(); err.textContent = ''; b.disabled = true; b.textContent = t('wait');
    try { await submit(); } catch (x) { if (!x.code) console.error(x); err.textContent = errText(x); }
    b.disabled = false; b.textContent = button;
  } }, h('h1', {}, title), kids, err, b, foot)));
}
const loginProps = { autocomplete: 'username', autocapitalize: 'none', spellcheck: 'false', required: true, maxlength: 30 };
function enterDone() { const to = afterLogin; afterLogin = ''; go(to); }
function rememberBox() { const i = h('input', { type: 'checkbox' }); return [h('label', { cls: 'check' }, i, t('remember')), i]; }

function loginPage(show) {
  const [l, li] = field(t('login'), loginProps);
  const [p, pi] = field(t('password'), { type: 'password', autocomplete: 'current-password', required: true });
  const [r, ri] = rememberBox();
  formPage(show, t('enter'), [l, p, r], t('enter'), async () => {
    signIn(await api('login', { login: li.value, key: await passKey(li.value, pi.value) }), ri.checked); enterDone();
  }, [h('a', { href: '#/recover' }, t('forgot')), h('p', {}, t('noAcc') + ' ', h('a', { href: '#/register' }, t('register')))]);
}
function registerPage(show) {
  const [n, ni] = field(t('name'), { autocomplete: 'name', required: true, maxlength: 60 }, t('nameHint'));
  const [l, li] = field(t('login'), loginProps, t('loginHint'));
  const [p, pi] = field(t('password'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  const [r, ri] = rememberBox();
  formPage(show, t('register'), [n, l, p, r], t('register'), async () => {
    if (!/^[a-z][a-z0-9._-]{2,29}$/i.test(li.value.trim())) throw fail('login_format');
    signIn(await api('register', { name: ni.value, login: li.value, key: await passKey(li.value, pi.value) }), ri.checked);
    toast(t('welcome', user.id)); enterDone();
  }, h('p', {}, t('hasAcc') + ' ', h('a', { href: '#/login' }, t('enter'))));
}
function recoverPage(show) {
  const [l, li] = field(t('login'), loginProps), [c, ci] = field(t('code'), { required: true, autocomplete: 'one-time-code' });
  const [p, pi] = field(t('newPass'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  formPage(show, t('recT'), [h('p', {}, t('recP')), l, c, p], t('changePass'), async () => {
    signIn(await api('recover', { login: li.value, code: ci.value, key: await passKey(li.value, pi.value) }), false);
    toast(t('passChanged')); go('');
  });
}
function account(show) {
  const [o, oi] = field(t('oldPass'), { type: 'password', autocomplete: 'current-password', required: true });
  const [p, pi] = field(t('newPass'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  formPage(show, user.name, [h('div', {}, h('p', { cls: 'hint' }, t('yourId')), h('p', { cls: 'idbox' }, user.id)),
    h('p', {}, t('login') + ': ' + user.login), btn(t('exit'), () => { signOut(); go(''); }, 'line'), h('h2', { style: 'margin-top:12px' }, t('changePass')), o, p],
  t('changePass'), async () => {
    let keep = false; try { keep = !!localStorage.getItem('oina_token'); } catch {}
    signIn(await api('changePassword', { old: await passKey(user.login, oi.value), key: await passKey(user.login, pi.value) }), keep);
    oi.value = pi.value = ''; toast(t('passChanged'));
  });
}

/* ---------- мои игры ---------- */
function delBtn(run) {
  let armed = false;
  const b = btn(t('del'), () => {
    if (!armed) { armed = true; b.textContent = t('delSure'); setTimeout(() => { armed = false; if (!b.disabled) b.textContent = t('del'); }, 4000); return; }
    busy(b, run);
  }, 'bad sm');
  return b;
}
const pubTag = c => c.public === 'yes' ? h('span', { cls: 'tag on' }, t('isPub')) : c.public === 'hidden' ? h('span', { cls: 'tag off' }, t('isHid')) : h('span', { cls: 'tag' }, t('isPriv'));
function pubBtn(c, done) {
  const b = btn(t(c.public === 'yes' ? 'unpub' : 'publish'), () => busy(b, async () => {
    c.public = (await api('setPublic', { id: c.id, public: c.public !== 'yes' })).public;
    toast(t(c.public === 'yes' ? 'published' : 'unpublished')); done();
  }), 'line sm');
  return c.public === 'hidden' ? null : b;
}
async function my(show) {
  const { tests } = await api('myTests');
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('mine')), link(t('create'), 'new')),
    tests.length ? h('div', { cls: 'grid' }, tests.map(c => cardEl(c, h('div', { cls: 'tools' }, h('div', { style: 'flex-basis:100%' }, pubTag(c)),
      link(t('edit'), 'edit/' + c.id, 'sm'), pubBtn(c, draw), delBtn(async () => {
        await api('deleteTest', { id: c.id }); tests.splice(tests.indexOf(c), 1); toast(t('deleted')); draw();
      })))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noMine')), link(t('create'), 'new'))));
  draw();
}

/* ---------- сохранения ---------- */
async function savesPage(show) {
  const { saves } = await api('saves');
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('saves'))),
    saves.length ? saves.map(x => h('div', { cls: 'sv', style: '--c:' + (COLOR[x.card.subject] || COLOR.other) },
      h('div', {}, h('h3', {}, rich(x.card.title)), h('p', {}, t(x.mode) + ' ', x.state && h('span', { cls: 'tag on' }, t('unfinished'))),
        x.games > 0 && h('p', { cls: 'hint' }, (x.mode === 'race' ? '' : t('best', x.best) + '. ' + t('last', x.last) + '. ') + t('games', x.games))),
      h('div', { cls: 'row' }, x.state ? link(t('cont'), `play/${x.card.id}/${x.mode}/go`, 'sm') : link(t('again'), 'test/' + x.card.id, 'line sm'),
        delBtn(async () => { await api('deleteSave', { test: x.card.id, mode: x.mode }); saves.splice(saves.indexOf(x), 1); toast(t('deleted')); draw(); }))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noSaves')), link(t('toCatalog'), ''))));
  draw();
}

/* ---------- страница игры ---------- */
const pairsOf = x => {
  const p = x.pairs.length >= 2 ? x.pairs : x.questions.map(q => ({ left: q.text, right: q.options[q.correct] }));
  const seen = new Set();
  return p.filter(a => !seen.has(a.left) && seen.add(a.left));
};
const opts = { quiz: '20', race: '2' };
async function testPage(show, id) {
  const { card, test } = await api('getTest', { id });
  document.title = test.title + ' | Ойна';
  const own = user && user.id === card.owner, n = test.questions.length;
  const pick = (mode, label, list) => { const x = h('select', { onchange: () => opts[mode] = x.value }, list.map(([v, l]) => h('option', { value: v, selected: v === opts[mode] }, l))); return h('label', {}, label, x); };
  const mode = (m, ok, why, extra) => h('div', { cls: 'panel mode', style: '--c:' + MODE_C[m] }, h('h3', {}, t(m)), h('p', {}, t(m + 'P')), extra,
    ok ? link(t('start'), `play/${id}/${m}`) : h('p', { cls: 'hint' }, why));
  const rep = btn(t('report'), () => user ? busy(rep, async () => { await api('report', { id }); toast(t('reported')); }) : go('login'), 'line sm');
  show(h('div', { cls: 'wrap page' },
    h('div', { cls: 'test-top', style: 'background:' + (COLOR[card.subject] || COLOR.other) }, h('h1', {}, rich(test.title)),
      h('p', {}, t('s_' + card.subject) + (card.grade ? ', ' + t('gr', card.grade) : '') + '. ' + (n ? t('nQ', n) : t('nP', test.pairs.length))),
      test.description && h('p', {}, rich(test.description)), h('p', {}, t('author', card.author) + ' (' + card.owner + ')')),
    h('h2', {}, t('modesT')),
    h('div', { cls: 'modes' },
      mode('quiz', n >= 1, t('fewQ', 1), pick('quiz', t('time'), [['10', t('sec', 10)], ['20', t('sec', 20)], ['40', t('sec', 40)], ['0', t('noTime')]])),
      mode('pairs', pairsOf(test).length >= 2, t('fewP')),
      mode('race', n >= 4, t('fewQ', 4), pick('race', t('teams'), [['2', '2'], ['3', '3'], ['4', '4']]))),
    h('div', { cls: 'row' }, own && link(t('edit'), 'edit/' + id, 'sm'), card.public === 'yes' && btn(t('copyLink'), () => copy(location.href), 'line sm'),
      !own && btn(t('makeCopy'), () => { draft = { id: '', test, public: false, dirty: true }; go('edit'); }, 'line sm'),
      btn(t('download'), () => saveFile(id + '.json', JSON.stringify(test, null, 2), 'application/json'), 'line sm'), !own && rep)));
}

/* ---------- создание ---------- */
const blankQ = () => ({ text: '', options: ['', '', '', ''], correct: 0, explanation: '' });
const blank = () => ({ title: '', description: '', subject: 'physics', grade: '', lang, questions: [blankQ()], pairs: [] });
function openDraft(test) { draft = { id: '', test: Object.assign(blank(), test), public: false, dirty: true }; go('edit'); }

function newPage(show) {
  const file = h('input', { type: 'file', accept: '.json,.csv,.xlsx', hidden: true, onchange: async () => {
    const f = file.files[0]; file.value = '';
    if (f) try { openDraft(await readTest(f)); } catch (e) { console.warn(e); toast(errText(e.code ? e : fail('bad_test'))); }
  } });
  const [tp, ti] = field(t('topic'), { maxlength: 300 });
  const sj = subjectSelect('physics'), gr = gradeSelect('', 'anyGr');
  const ln = h('select', {}, [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']].map(([v, l]) => h('option', { value: v, selected: v === lang }, l)));
  const cn = h('select', {}, [5, 10, 15, 20, 30].map(x => h('option', { value: String(x), selected: x === 10 }, String(x))));
  const ask = () => ({ topic: ti.value.trim(), subject: sj.value, grade: gr.value, lang: ln.value, count: Number(cn.value) });
  const need = () => { if (ti.value.trim().length < 3) { toast(t('e_no_topic')); ti.focus(); return false; } return true; };
  const answer = h('textarea', {});
  const gen = btn(t('generate'), () => need() && busy(gen, async () => openDraft((await api('generate', ask())).test), t('generating')));
  show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('newT'))), h('div', { cls: 'ways' },
    h('section', { cls: 'panel' }, h('h2', {}, t('byAi')), h('p', {}, t(user.ai ? 'byAiP' : 'aiOff')), tp,
      h('div', { cls: 'two' }, h('label', {}, t('subject'), sj), h('label', {}, t('grade'), gr), h('label', {}, t('lang'), ln), h('label', {}, t('count'), cn)),
      user.ai ? gen : [btn(t('copyPrompt'), () => need() && copy(prompt_(ask())), 'line'), h('label', {}, t('pasteAns'), answer),
        btn(t('openAns'), () => { try { openDraft(fromJson(answer.value)); } catch (e) { toast(t('e_bad_test')); } })]),
    h('section', { cls: 'panel' }, h('h2', {}, t('fromFile')), h('p', {}, t('fromFileP')), file, h('button', { type: 'button', cls: 'linkish', style: 'text-align:left', onclick: () =>
      saveFile('oina-ulgi.csv', '\ufeff' + (lang === 'ru' ? 'Вопрос;Верный ответ;Неверный 1;Неверный 2;Неверный 3;Неверный 4;Пояснение\r\nВ каких единицах измеряют силу?;Ньютон;Джоуль;Ватт;Паскаль;;Единица названа в честь Исаака Ньютона'
        : 'Сұрақ;Дұрыс жауап;Қате 1;Қате 2;Қате 3;Қате 4;Түсіндірме\r\nКүш қандай бірлікпен өлшенеді?;Ньютон;Джоуль;Ватт;Паскаль;;Бірлік Исаак Ньютонның құрметіне аталған'), 'text/csv') }, t('template')),
      btn(t('choose'), () => file.click())),
    h('section', { cls: 'panel' }, h('h2', {}, t('byHand')), h('p', {}, t('byHandP')), btn(t('openForm'), () => { if (!draft || draft.id || !draft.dirty) draft = { id: '', test: blank(), public: false }; go('edit'); })))));
}
function prompt_(a) {
  return `Составь школьный тест. Тема: ${a.topic}. Предмет: ${I18N['s_' + a.subject][1]}. Класс: ${a.grade || 'любой'}. Язык теста: ${{ kk: 'казахский', ru: 'русский', en: 'английский' }[a.lang]}. Вопросов: ${a.count}. Пар: ${Math.min(12, a.count)}.
У каждого вопроса ровно один верный ответ и три правдоподобных неверных. Поле correct: номер верного ответа, счёт с 0, меняй его от вопроса к вопросу. Формулы пиши в LaTeX между знаками $, дроби через \\frac, обратную черту в JSON удваивай. Пары: термин и короткое определение или формула, без повторов.
Ответь только JSON, без пояснений, строго такого вида:
{"title":"","subject":"${a.subject}","grade":"${a.grade}","lang":"${a.lang}","questions":[{"text":"","options":["","","",""],"correct":0,"explanation":""}],"pairs":[{"left":"","right":""}]}`;
}

/* ---------- чтение файлов ---------- */
function fromJson(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  const x = JSON.parse(text.slice(a, b + 1)), str = v => v === undefined || v === null ? '' : String(v);
  const questions = (Array.isArray(x.questions) ? x.questions : []).filter(q => q && Array.isArray(q.options)).slice(0, 300)
    .map(q => ({ text: str(q.text), options: q.options.slice(0, 6).map(str), correct: Number(q.correct) || 0, explanation: str(q.explanation) }));
  const pairs = (Array.isArray(x.pairs) ? x.pairs : []).filter(Boolean).slice(0, 200).map(p => ({ left: str(p.left), right: str(p.right) }));
  if (!questions.length && !pairs.length) throw fail('bad_test');
  return { title: str(x.title), description: str(x.description), subject: SUBJ.includes(x.subject) ? x.subject : 'other', grade: str(x.grade),
    lang: ['kk', 'ru', 'en'].includes(x.lang) ? x.lang : lang, questions, pairs };
}
async function readTest(f) {
  if (f.size > 5e6) throw fail('too_big');
  const buf = await f.arrayBuffer(), ext = f.name.split('.').pop().toLowerCase();
  if (ext === 'json') return fromJson(new TextDecoder().decode(buf));
  let rows;
  if (ext === 'xlsx') rows = await readXlsx(buf);
  else {
    let text;
    try { text = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch { text = new TextDecoder('windows-1251').decode(buf); }
    rows = readCsv(text);
  }
  rows = rows.map(r => Array.from({ length: 7 }, (_, i) => String(r[i] ?? '').trim())).filter(r => r[0] && r[1]);
  if (rows.length && /^(вопрос|сұрақ|question)/i.test(rows[0][0]) && !/\?/.test(rows[0][0])) rows.shift();
  const questions = rows.filter(r => r.slice(2, 6).some(Boolean)).slice(0, 300).map(r => {
    const o = shuffle([...new Set(r.slice(1, 6).filter(Boolean))]);
    return { text: r[0], options: o, correct: o.indexOf(r[1]), explanation: r[6] };
  });
  // Строки без неверных ответов становятся парами
  const pairs = rows.filter(r => !r.slice(2, 6).some(Boolean)).map(r => ({ left: r[0], right: r[1] }));
  if (!questions.length && !pairs.length) throw fail('bad_test');
  return { title: f.name.replace(/\.[^.]+$/, ''), questions, pairs };
}
function readCsv(text) {
  text = text.replace(/^\ufeff/, '');
  const first = text.split('\n')[0], n = c => first.split(c).length;
  const d = ['\t', ';', ','].sort((a, b) => n(b) - n(a))[0];
  const rows = [[]]; let cell = '', q = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else q = false; } else cell += c; }
    else if (c === '"' && !cell) q = true;
    else if (c === d) { rows.at(-1).push(cell); cell = ''; }
    else if (c === '\n') { rows.at(-1).push(cell); cell = ''; rows.push([]); }
    else if (c !== '\r') cell += c;
  }
  rows.at(-1).push(cell);
  return rows;
}
/** Небольшое чтение .xlsx без библиотек: это zip с XML внутри. */
async function readXlsx(buf) {
  const v = new DataView(buf), u8 = new Uint8Array(buf), files = {};
  let e = buf.byteLength - 22;
  while (e >= 0 && v.getUint32(e, true) !== 0x06054b50) e--;
  if (e < 0) throw fail('bad_test');
  let p = v.getUint32(e + 16, true);
  for (let n = v.getUint16(e + 10, true); n--;) {
    const nl = v.getUint16(p + 28, true);
    files[new TextDecoder().decode(u8.subarray(p + 46, p + 46 + nl))] = [v.getUint16(p + 10, true), v.getUint32(p + 20, true), v.getUint32(p + 42, true)];
    p += 46 + nl + v.getUint16(p + 30, true) + v.getUint16(p + 32, true);
  }
  const xml = async name => {
    if (!files[name]) return null;
    const [method, len, at] = files[name], from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
    const reader = (method ? new Blob([u8.subarray(from, from + len)]).stream().pipeThrough(new DecompressionStream('deflate-raw'))
      : new Blob([u8.subarray(from, from + len)]).stream()).getReader();
    const parts = []; let total = 0;
    for (;;) { const { done, value } = await reader.read(); if (done) break; total += value.length; if (total > 4e7) throw fail('too_big'); parts.push(value); }
    return new DOMParser().parseFromString(await new Blob(parts).text(), 'application/xml');
  };
  const all = (n, tag) => [...n.getElementsByTagNameNS('*', tag)];
  const book = await xml('xl/workbook.xml'), rels = await xml('xl/_rels/workbook.xml.rels');
  const rid = [...all(book, 'sheet')[0].attributes].find(a => a.localName === 'id' && a.prefix).value;
  const target = all(rels, 'Relationship').find(r => r.getAttribute('Id') === rid).getAttribute('Target');
  const words = await xml('xl/sharedStrings.xml');
  const say = n => all(n, 't').filter(x => x.parentNode.localName !== 'rPh').map(x => x.textContent).join('');
  const dict = words ? all(words, 'si').map(say) : [];
  return all(await xml(target[0] === '/' ? target.slice(1) : 'xl/' + target), 'row').map(r => {
    const out = [];
    all(r, 'c').forEach((c, i) => {
      const ref = (c.getAttribute('r') || '').replace(/\d/g, '');
      const col = ref ? [...ref].reduce((a, x) => a * 26 + x.charCodeAt(0) - 64, 0) - 1 : i;
      const val = all(c, 'v')[0]?.textContent ?? '', type = c.getAttribute('t');
      if (col < 7) out[col] = type === 's' ? dict[val] : type === 'inlineStr' ? say(c) : !type || type === 'n' ? (val === '' ? '' : String(Number(Number(val).toPrecision(15)))) : val;
    });
    return out;
  });
}

/* ---------- редактор ---------- */
async function editPage(show, id) {
  if (id && !(draft && draft.id === id && draft.dirty)) {
    const r = await api('getTest', { id });
    if (r.card.owner !== user.id) throw fail('not_found');
    draft = { id, test: r.test, public: r.card.public === 'yes', hidden: r.card.public === 'hidden' };
  }
  if (!draft) return go('new');
  if (!id && draft.id) return go('edit/' + draft.id);
  const d = draft, x = d.test;
  const touch = () => { d.dirty = true; };
  const bind = (o, k, el) => { el.value = o[k] ?? ''; el.addEventListener('input', () => { o[k] = el.value; touch(); }); return el; };
  const ln = h('select', {}, [['kk', 'Қазақша'], ['ru', 'Русский'], ['en', 'English']].map(([v, l]) => h('option', { value: v }, l)));
  const qs = h('div'), ps = h('div'), count = h('span', { cls: 'hint' });
  const tick = () => { count.textContent = ' ' + x.questions.length; };

  function qEl(q) {
    while (q.options.length < 4) q.options.push('');
    const group = 'q' + Math.random().toString(36).slice(2), prev = h('div', { cls: 'preview', hidden: true }), num = h('h3');
    const look = () => {
      const any = [q.text, ...q.options, q.explanation].some(z => /\$[^$]+\$/.test(z));
      prev.hidden = !any;
      if (any) prev.replaceChildren(h('p', {}, rich(q.text)), ...q.options.filter(Boolean).map(o => h('p', {}, rich(o))), q.explanation ? h('p', { cls: 'hint' }, rich(q.explanation)) : '');
    };
    const area = (k, ph) => h('label', {}, ph, bind(q, k, h('textarea', { oninput: () => look(), maxlength: 1000 })));
    const el = h('section', { cls: 'panel q' }, h('div', { cls: 'qh' }, num, btn(t('del'), () => { x.questions.splice(x.questions.indexOf(q), 1); el.remove(); touch(); renum(); }, 'bad sm')),
      area('text', t('qText')), h('div', { cls: 'opts' }, q.options.map((o, i) => h('div', { cls: 'opt' },
        h('input', { type: 'radio', name: group, checked: q.correct === i, 'aria-label': t('rightOne', i + 1), onchange: () => { q.correct = i; touch(); } }),
        bind(q.options, i, h('input', { 'aria-label': t('opt', i + 1), placeholder: t('opt', i + 1), maxlength: 300, oninput: () => look() }))))),
      area('explanation', t('expl')), prev);
    el.num = num;
    look(); setTimeout(look);
    return el;
  }
  const renum = () => { [...qs.children].forEach((e, i) => e.num.textContent = t('qN', i + 1)); tick(); };
  function pEl(p) {
    const el = h('div', { cls: 'pair' }, bind(p, 'left', h('input', { placeholder: t('left'), 'aria-label': t('left'), maxlength: 300 })),
      bind(p, 'right', h('input', { placeholder: t('right'), 'aria-label': t('right'), maxlength: 300 })),
      btn(t('del'), () => { x.pairs.splice(x.pairs.indexOf(p), 1); el.remove(); touch(); }, 'bad sm'));
    return el;
  }
  const pub = h('input', { type: 'checkbox', checked: d.public, disabled: d.hidden, onchange: () => { d.public = pub.checked; touch(); } });
  const saveB = btn(t('save'), () => {
    const used = x.questions.filter(q => q.text.trim() || q.options.some(o => o.trim()));
    const bad = x.questions.findIndex(q => used.includes(q) && !(q.text.trim() && (q.options[q.correct] || '').trim() && new Set(q.options.map(o => o.trim()).filter(Boolean)).size >= 2));
    if (!x.title.trim()) return toast(t('e_no_title'));
    if (bad >= 0) { qs.children[bad].scrollIntoView({ block: 'center' }); return toast(t('badQ', bad + 1)); }
    busy(saveB, async () => {
      const r = await api('saveTest', { id: d.id, public: d.public, test: { ...x, questions: used } });
      d.dirty = false; draft = null; toast(t('saved')); go('test/' + r.id);
    });
  });
  qs.append(...x.questions.map(qEl)); ps.append(...x.pairs.map(pEl)); renum();
  show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, d.id ? t('edit') : t('newT'))),
    h('div', { cls: 'panel meta' }, h('label', {}, t('title'), bind(x, 'title', h('input', { maxlength: 120 }))),
      h('label', {}, t('subject'), bind(x, 'subject', subjectSelect())), h('label', {}, t('grade'), bind(x, 'grade', gradeSelect('', 'anyGr'))), h('label', {}, t('lang'), bind(x, 'lang', ln)),
      h('label', { cls: 'wide' }, t('descr'), bind(x, 'description', h('input', { maxlength: 500 })))),
    h('h2', { cls: 'sect' }, t('questions'), count), h('p', { cls: 'hint' }, t('optHint')), qs,
    h('div', { style: 'margin-top:16px' }, btn(t('addQ'), () => { if (x.questions.length >= 300) return toast(t('e_too_big')); const q = blankQ(); x.questions.push(q); const e = qEl(q); qs.append(e); renum(); touch(); e.querySelector('textarea').focus(); }, 'line')),
    h('h2', { cls: 'sect' }, t('pairsT')), h('p', { cls: 'hint' }, t('pairsH')), ps,
    h('div', { style: 'margin-top:14px' }, btn(t('addP'), () => { const p = { left: '', right: '' }; x.pairs.push(p); const e = pEl(p); ps.append(e); touch(); e.querySelector('input').focus(); }, 'line'))),
  h('div', { cls: 'bar' }, h('div', { cls: 'wrap row', style: 'justify-content:space-between' }, h('label', { cls: 'check' }, pub, t(d.hidden ? 'isHid' : 'makePub')), saveB)));
}

/* ---------- игры ---------- */
async function playPage(show, id, mode, resume) {
  if (!['quiz', 'pairs', 'race'].includes(mode)) return go('test/' + id);
  const [{ card, test }, sv] = await Promise.all([api('getTest', { id }), resume && user ? api('saves') : null]);
  let state = sv && (sv.saves.find(x => x.card.id === id && x.mode === mode) || {}).state;
  if (state && state.v !== card.updated) { state = null; toast(t('changed')); }
  const enough = mode === 'pairs' ? pairsOf(test).length >= 2 : test.questions.length >= (mode === 'race' ? 4 : 1);
  if (!enough) return go('test/' + id);
  document.title = test.title + ' | Ойна';
  const box = h('div', { cls: 'play' });
  if (!show(box)) return;
  const g = {
    card, test, box, state, timers: new Set(), over: false,
    after(ms, fn) { const x = setTimeout(() => { g.timers.delete(x); fn(); }, ms); g.timers.add(x); return x; },
    top(left, st) {
      const b = btn(t(user ? 'saveExit' : 'quit'), () => user ? busy(b, async () => {
        await api('putSave', { test: id, mode, state: { ...st(), v: card.updated } }); toast(t('saved')); go('saves');
      }) : go('test/' + id), 'line sm');
      return h('div', { cls: 'play-top' }, left, b);
    },
    async end(score, kids) {
      g.over = true; stopGame && stopGame(); stopGame = null;
      const best = h('p', { cls: 'hint' }, user ? '' : h('a', { href: '#/login', onclick: () => afterLogin = 'test/' + id }, t('guest')));
      box.replaceChildren(h('div', { cls: 'panel result' }, kids, best, h('div', { cls: 'row', style: 'justify-content:center' }, btn(t('again'), () => go(`play/${id}/${mode}`)), link(t('otherGame'), 'test/' + id, 'line'))));
      $app.focus({ preventScroll: true }); scrollTo(0, 0);
      if (user) try { const r = await api('putSave', { test: id, mode, score }); best.textContent = mode === 'race' ? '' : t('best', r.best); } catch (e) { toast(errText(e)); }
    }
  };
  let keys = null;
  const onKey = e => { if (keys && !e.ctrlKey && !e.metaKey && !e.altKey) keys(e); };
  addEventListener('keydown', onKey);
  g.keys = f => keys = f;
  stopGame = () => { g.over = true; g.timers.forEach(clearTimeout); cancelAnimationFrame(g.raf); removeEventListener('keydown', onKey); };
  ({ quiz, pairs, race })[mode](g);
}
/** Вопрос с ответами. done(верно, доля оставшегося времени) вызывается один раз, next после кнопки «Дальше». */
function askEl(g, q, sec, done, next, last) {
  const order = shuffle(q.options.map((_, i) => i)), bar = h('i'), from = performance.now();
  const wrap = h('div'), answers = h('div', { cls: 'answers' });
  let ended = false;
  const finish = pick => {
    if (ended) return;
    ended = true; cancelAnimationFrame(g.raf);
    const ok = pick === q.correct, left = sec ? Math.max(0, 1 - (performance.now() - from) / 1000 / sec) : 0;
    bs.forEach((b, k) => { b.disabled = true; b.classList.add(order[k] === q.correct ? 'right' : order[k] === pick ? 'wrong' : 'dim'); });
    done(ok, left);
    const n = btn(t(last() ? 'finish' : 'next'), next);
    wrap.append(h('div', { cls: 'after' }, h('div', { role: 'status' }, h('strong', {}, ok ? t('right_') : [t(pick === null ? 'timeUp' : 'wrong_'), rich(q.options[q.correct])]),
      q.explanation && h('p', {}, rich(q.explanation))), n));
    n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    g.keys(null);
  };
  const bs = order.map((o, k) => h('button', { cls: 'ans a' + k, type: 'button', onclick: () => finish(o) }, h('b', {}, String(k + 1)), rich(q.options[o])));
  answers.append(...bs);
  g.keys(e => { const k = Number(e.key) - 1; if (k >= 0 && k < bs.length) finish(order[k]); });
  if (sec) {
    const step = () => {
      const l = 1 - (performance.now() - from) / 1000 / sec;
      bar.style.width = Math.max(0, l * 100) + '%'; bar.className = l < .25 ? 'low' : '';
      if (l <= 0) finish(null); else g.raf = requestAnimationFrame(step);
    };
    g.raf = requestAnimationFrame(step);
  }
  wrap.append(...(sec ? [h('div', { cls: 'timer' }, bar)] : []), h('div', { cls: 'ask' }, rich(q.text)), answers);
  return wrap;
}
function quiz(g) {
  const Q = g.test.questions;
  const st = g.state || { order: shuffle(Q.map((_, i) => i)), i: 0, score: 0, bad: [], sec: Number(opts.quiz) };
  const end = () => g.end(st.score, [h('h1', {}, t('resT')), h('div', { cls: 'big' }, String(st.score)), h('p', {}, t('correctN', Q.length - st.bad.length, Q.length)),
    st.bad.length > 0 && h('div', { cls: 'review' }, h('h2', {}, t('review')), st.bad.map(i => h('div', {}, h('p', {}, rich(Q[i].text)), h('p', {}, h('strong', {}, rich(Q[i].options[Q[i].correct]))), Q[i].explanation && h('p', { cls: 'hint' }, rich(Q[i].explanation)))))]);
  const draw = () => {
    if (st.i >= Q.length) return end();
    const no = st.i, sc = h('span', { cls: 'score' }, t('points', st.score));
    g.box.replaceChildren(g.top([h('span', {}, t('question', no + 1, Q.length)), sc], () => st), askEl(g, Q[st.order[no]], st.sec, (ok, left) => {
      if (ok) st.score += st.sec ? 500 + Math.round(500 * left) : 1000; else st.bad.push(st.order[no]);
      st.i++; sc.textContent = t('points', st.score);
    }, draw, () => st.i >= Q.length));
  };
  draw();
}
function pairs(g) {
  const P = pairsOf(g.test), R = 6;
  const st = g.state || { order: shuffle(P.map((_, i) => i)), r: 0, bad: 0 };
  // Последний раунд не должен состоять из одной пары
  const rounds = []; for (let i = 0; i < P.length; i += R) rounds.push(st.order.slice(i, i + R));
  if (rounds.length > 1 && rounds.at(-1).length === 1) rounds.at(-1).unshift(rounds.at(-2).pop());
  const score = () => Math.max(0, P.length * 100 - st.bad * 20);
  const draw = () => {
    if (st.r >= rounds.length) return g.end(score(), [h('h1', {}, t('resT')), h('div', { cls: 'big' }, String(score())), h('p', {}, t('mistakes', st.bad))]);
    const ids = rounds[st.r], err = h('span', { cls: 'score' }, t('mistakes', st.bad)), from = st.bad;
    let sel = null, left = ids.length;
    const mk = (i, side) => { const b = h('button', { cls: 'pc', type: 'button', 'aria-pressed': 'false', onclick: () => tap(b) }, rich(P[i][side])); b.p = i; b.side = side; return b; };
    const tap = b => {
      if (b.classList.contains('ok')) return;
      if (!sel || sel.side === b.side) { sel && sel.setAttribute('aria-pressed', 'false'); sel = sel === b ? null : b; sel && b.setAttribute('aria-pressed', 'true'); return; }
      const a = sel; sel = null; a.setAttribute('aria-pressed', 'false');
      // Сравниваем текст: у двух терминов может быть одинаковый ответ
      const l = a.side === 'left' ? a : b, r = a.side === 'left' ? b : a;
      if (P[l.p].right === P[r.p].right) { [a, b].forEach(z => { z.classList.add('ok'); z.disabled = true; }); if (!--left) g.after(500, () => { st.r++; draw(); }); }
      else { st.bad++; err.textContent = t('mistakes', st.bad); [a, b].forEach(z => z.classList.add('no')); g.after(550, () => [a, b].forEach(z => z.classList.remove('no'))); }
    };
    const L = shuffle(ids), RR = shuffle(ids);
    // При сохранении посреди раунда он начнётся заново, поэтому и ошибки берём на его начало
    g.box.replaceChildren(g.top([h('span', {}, t('round', st.r + 1, rounds.length)), err], () => left ? { ...st, bad: from } : { ...st, r: st.r + 1 }),
      h('div', { cls: 'pairs' }, L.flatMap((i, k) => [mk(i, 'left'), mk(RR[k], 'right')])));
  };
  draw();
}
function race(g) {
  const Q = g.test.questions, C = ['#1f3f8f', '#c33f35', '#1f7a5c', '#7a3b78'];
  const n = Math.min(Number(opts.race), Math.floor(Q.length / 2));
  const st = g.state || { order: shuffle(Q.map((_, i) => i)), i: 0, pos: Array(n).fill(0), goal: Math.max(2, Math.min(10, Math.ceil(Q.length / n * .7))) };
  const N = st.pos.length, total = Q.length - Q.length % N; // у всех команд поровну ходов
  const names = st.pos.map((_, i) => t('team', i + 1));
  const over = () => st.i >= total || (st.i % N === 0 && Math.max(...st.pos) >= st.goal);
  const lanes = now => h('div', { style: 'margin-bottom:16px' }, names.map((nm, i) => h('div', { cls: 'lane' + (i === now ? ' now' : ''), style: '--c:' + C[i] }, h('strong', {}, nm),
    h('div', { cls: 'track' }, Array.from({ length: st.goal + 1 }, () => h('span')), h('i', { style: `left:${Math.min(1, st.pos[i] / st.goal) * 100}%;transform:translateX(-${Math.min(1, st.pos[i] / st.goal) * 65}%)` })))));
  const draw = () => {
    if (over()) {
      const m = Math.max(...st.pos), w = names.filter((_, i) => st.pos[i] === m);
      return g.end(m, [h('h1', {}, t(w.length > 1 ? 'draw' : 'win', w.join(', '))), h('div', { style: 'width:100%;text-align:left' }, lanes(-1))]);
    }
    const team = st.i % N; let track = lanes(team);
    g.box.replaceChildren(g.top(h('span', { cls: 'score' }, t('turn', names[team])), () => st), track, askEl(g, Q[st.order[st.i]], 0, ok => {
      if (ok) st.pos[team] = Math.min(st.goal, st.pos[team] + 1);
      st.i++;
      const i = track.querySelectorAll('i')[team], f = st.pos[team] / st.goal;
      i.style.left = f * 100 + '%'; i.style.transform = `translateX(-${f * 65}%)`;
    }, draw, over));
  };
  draw();
}

route();
if (token) api('me').then(r => { user = r.user; let keep = false; try { keep = !!localStorage.getItem('oina_token'); } catch {} store.set('oina_user', JSON.stringify(user), keep); drawTop(); }).catch(() => {});
