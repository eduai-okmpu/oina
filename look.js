'use strict';
/* Кейіпкердің сыртқы түрі: көзілдірік (g), бас киім (h), заттың түсі (m), фон (b), жақтау (f). Жазылуы: «fox~g1h5m1b7f2».
   Көзілдірік пен бас киім сурет үстіне жапсырылмайды: әр үйлесім кейіпкердің өз суреті ретінде басылған,
   assets/look/<кейіпкер>-<бас киім><көзілдірік>.webp. Тізімге тек соңынан қосуға болады, сақталған жазулар нөмірмен тұрады. */
Object.assign(I18N, {
  lk_a: 'Кейіпкер', lk_h: 'Бас киім', lk_g: 'Көзілдірік', lk_m: 'Түсі', lk_b: 'Фон', lk_f: 'Жақтау', lkNone: 'Өз қалпы', lkNoFrame: 'Жақтаусыз', lkPaper: 'Қағаз', lkYellow: 'Сары', lkDice: 'Кездейсоқ', lkSave: 'Сақтау', lkOpen: 'Кейіпкерді безендіру', lkSaved: 'Кейіпкер сақталды', lkBuy: '{0} тиынға алу', lkLack: 'Тағы {0} тиын керек', lkBought: 'Алынды', lkLocked: 'Дүкеннен алынады', lkNoHead: 'Бұл кейіпкерге бас киім мен көзілдірік киілмейді, бірақ түсін, фонын, жақтауын таңдауға болады.'
});
const PAPER = ['#ded7ff', '#c6ecd8', '#ffc6ae', '#ffe490', '#c6ddfb', '#facbd9'], INK = ['#5932c8', '#17614a', '#8b3517', '#6d4c00', '#2a4f94', '#94304f'];
const LOOKS_RE = /^(?:[ghmbf]\d{1,2}){0,6}$/;
/** Басы жоқ заттар мен дулыға киген кейіпкерлерге бас киім басылмаған */
const NO_HEAD = new Set(['ammonite', 'flask', 'microscope', 'rocket', 'saturn', 'telescope', 'astronaut', 'warrior']);
const GLASSES = ['Дөңгелек көзілдірік', 'Күннен қорғайтын көзілдірік'];
const HATS = ['Тоқыма бөрік', 'Құлаққап', 'Түлек қалпағы', 'Тәж', 'Гүл тәжі', 'Тақия', 'Цилиндр', 'Қалпақ'];
/** [атауы, r, g, b]: суреттегі сарының орнына түсетін бояу. Ақ-қара бөлігі өзгермейді */
const TINTS = [['Маржан', 1, .43, .3], ['Жалбыз', .3, .85, .62], ['Күлгін', .55, .38, 1], ['Көк', .28, .55, 1], ['Қызғылт', 1, .5, .72], ['Ақ', 1, .99, .96]];
/** [файл, атауы, бағасы]. Бағаны сервер де тексереді: Code.gs ішіндегі BACKS пен FRAMES */
const BACKS = [...PAPER.map((c, i) => [c, 'Қағаз ' + (i + 1), 0]), ['steppe', 'Дала', 30], ['sea', 'Теңіз', 30], ['peaks', 'Таулар', 30], ['city', 'Қала', 40], ['birch', 'Қайың тоғайы', 40], ['clouds', 'Бұлттар', 50], ['rays', 'Күн шуағы', 50], ['ornament', 'Ою-өрнек', 60], ['moon', 'Айлы түн', 60], ['planet', 'Ғаламшар', 80], ['dunes', 'Құм төбелер', 40], ['tulips', 'Қызғалдақтар', 40], ['graph', 'Торкөз қағаз', 30], ['library', 'Кітапхана', 50], ['board', 'Тақта', 50], ['stage', 'Сахна', 80], ['aurora', 'Полярлық шұғыла', 100]];
/** [файл, атауы, бағасы, ішкі тесігінің сыртқы өлшемге қатынасы] */
const FRAMES = [null, ['torn', 'Жыртылған қағаз', 0, .686], ['rope', 'Арқан', 30, .727], ['tape', 'Өлшегіш таспа', 30, .741], ['daisy', 'Түймедақ', 40, .56], ['film', 'Кинотаспа', 40, .652], ['laurel', 'Лавр', 50, .686], ['wheat', 'Бидай масақтары', 60, .619], ['flame', 'От', 60, .628], ['bolts', 'Найзағай', 80, .749], ['baroque', 'Ою жақтау', 80, .604], ['rosette', 'Марапат', 100, .56], ['gears', 'Тістегеріш', 60, .56], ['pearls', 'Моншақ', 60, .648], ['feather', 'Қауырсын', 60, .61], ['chain', 'Шынжыр', 50, .736], ['leaves', 'Күзгі жапырақ', 50, .58], ['stamp', 'Пошта маркасы', 30, .705]];
const LOOK_SETS = { h: HATS, g: GLASSES, m: TINTS, b: BACKS, f: FRAMES };
const itemOf = id => (id[0] === 'b' ? BACKS : id[0] === 'f' ? FRAMES : [])[Number(id.slice(1))], itemPrice = id => itemOf(id)?.[2] || 0;

/** «g1h5» → { g: 1, h: 5 }. Танымайтын нөмірлер алынып тасталады */
function readLook(s) { const out = {}; if (LOOKS_RE.test(s || '')) for (const [, k, n] of (s || '').matchAll(/([ghmbf])(\d{1,2})/g)) if (LOOK_SETS[k][Number(n)]) out[k] = Number(n); return out; }
const writeLook = o => ['g', 'h', 'm', 'b', 'f'].filter(k => o[k] !== undefined && o[k] !== null).map(k => k + o[k]).join('');
const splitAva = s => { const [id = '', look = ''] = String(s || '').split('~'); return { id: avaAt(id) >= 0 ? id : '', look: writeLook(readLook(look)) }; };
const joinAva = (id, look) => id + (look ? '~' + look : '');
/** Желіден келген жазу: белгісіз ештеңе өтпейді */
const cleanAva = s => { const { id, look } = splitAva(typeof s === 'string' ? s.slice(0, 40) : ''); return id ? joinAva(id, look) : ''; };
const raw = (markup, box, cls) => { const e = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); e.setAttribute('viewBox', box); e.setAttribute('class', cls); e.innerHTML = markup; return e; };
const pic = (src, cls = '') => h('img', { alt: '', draggable: 'false', loading: 'lazy', decoding: 'async', cls: cls || null, src: 'assets/' + src + '.webp' });
/** Коллаж суреті: ақ-қара растр, бір сары бөлшегі бар */
const artPic = (name, cls = '') => pic('art/' + name, ('snip ' + cls).trim());
/** Бос бет: суреті, түсіндірмесі, келесі қадамы */
const nothing = (art, text, ...more) => h('div', { cls: 'empty' }, artPic(art), typeof text === 'string' ? h('p', {}, text) : text, ...more);

/* Сарыны басқа бояуға ауыстыратын сүзгілер: сұр түсте r = b, сондықтан ол өзгеріссіз өтеді */
if (typeof document !== 'undefined') document.body.prepend(raw(TINTS.map(([, ...T], i) => { const k = 1.03, row = v => `${(k * v).toFixed(3)} 0 ${(1 - k * v).toFixed(3)} 0 0`; return `<filter id="tint${i}" color-interpolation-filters="sRGB" x="0" y="0" width="1" height="1"><feColorMatrix values="${T.map(row).join(' ')} 0 0 0 1 0"/></filter>`; }).join(''), '0 0 1 1', 'tints'));
const tinted = L => L.m === undefined ? null : `filter:url(#tint${L.m})`;
const avaFile = (id, L) => !NO_HEAD.has(id) && (L.h !== undefined || L.g !== undefined) ? `look/${id}-${L.h === undefined ? 0 : L.h + 1}${L.g === undefined ? 0 : L.g + 1}` : 'avatars/' + id;
const dressed = (id, L, cls = '') => { const e = pic(avaFile(id, L), cls); if (L.m !== undefined) e.style.cssText = tinted(L); return e; };

/** Дөңгелек аватар: фон, кейіпкер, жақтау. Бас шеңберден сәл шығып тұрады, қиынды сияқты */
function face(u, cls = '') {
  const i = avaAt(u.avatar), k = i >= 0 ? i % 6 : [...(u.id || '')].reduce((n, c) => n + c.charCodeAt(0), 0) % 6, L = readLook(u.look), back = BACKS[L.b], F = L.f && FRAMES[L.f];
  const disc = h('span', { cls: 'face-in' + (!back || L.b < 6 ? ' paper' : ''), style: (back && L.b > 5 ? `background-image:url(assets/look/b-${back[0]}.webp)` : `background-color:${back ? back[0] : PAPER[k]}`) + `;color:${INK[k]}` }, i < 0 && ([...u.name][0] || '?'));
  const cut = c => i >= 0 && h('span', { cls: c }, dressed(u.avatar, L));
  const ring = F && pic('look/f-' + F[0], 'frame'); if (ring && L.m !== undefined) ring.style.cssText = tinted(L);
  return h('b', { cls: 'face ' + cls + (i >= 0 ? ' pic' : '') + (F ? ' framed' : ''), style: F ? `--in:${(50 - 61 * F[3]).toFixed(1)}%` : null, 'aria-hidden': 'true' }, disc, cut('cut'), ring, F && cut('cut over'));
}

/** Кейіпкер шеберханасы. owned: ашық заттар; buy(id) берілсе, жабық зат осы жерден алынады */
function lookBox({ avatar, look, owned = [], coins = 0, avatars, change: tell, buy }) {
  let id = avatar || 'fox', L = readLook(look), last = { ...L }, tab = 'a';
  const view_ = h('div', { cls: 'lk-view' }), tabs = h('div', { cls: 'lk-tabs', role: 'group' }), grid = h('div', { cls: 'lk-grid' }), foot = h('div', { cls: 'lk-foot', 'aria-live': 'polite' });
  const open = thing => !itemPrice(thing) || owned.includes(thing), now = () => writeLook(L), looks = () => NO_HEAD.has(id) ? writeLook({ ...L, g: null, h: null }) : now();
  const show_ = () => view_.replaceChildren(face({ avatar: id, look: now(), name: '?' }, 'huge'));
  const swap = async () => { const probe = new Image(); probe.src = `assets/${avaFile(id, L)}.webp`; try { await probe.decode(); } catch { /* сурет бәрібір көрсетіледі */ } show_(); };
  /** Киіп көрген, бірақ алынбаған зат келесі таңдауда шешіледі */
  const undress = () => { for (const k of 'bf') if (L[k] !== undefined && !open(k + L[k])) { delete L[k]; if (last[k] !== undefined) L[k] = last[k]; } last = { ...L }; };
  const pick = (k, n) => {
    foot.replaceChildren(); undress(); if (k === 'a') id = n; else if (n === null) delete L[k]; else L[k] = n;
    const locked = k !== 'a' && n !== null && !open(k + n); swap(); mark(); if (k === 'a') heads();
    if (locked) shop(k + n); else tell?.(id, looks());
  };
  /** Жабық затты киіп көруге болады, бірақ сақталмайды */
  function shop(thing) {
    const price = itemPrice(thing), lack = price - coins;
    foot.replaceChildren(!buy ? h('p', { cls: 'hint' }, t('lkLocked')) : lack > 0 ? h('p', { cls: 'hint' }, coin(), ' ', t('lkLack', lack)) : btn([coin(), t('lkBuy', price)], async e => { const b = e.currentTarget; b.disabled = true; try { const u = await buy(thing); owned = u.owned; coins = u.coins; last = { ...L }; toast(t('lkBought'), true); foot.replaceChildren(); draw(); tell?.(id, looks()); popPaper(view_, true); } catch (x) { toast(errText(x)); b.disabled = false; } }));
  }
  const mark = () => { for (const b of grid.children) b.setAttribute('aria-pressed', String(tab === 'a' ? b.dataset.v === id : b.dataset.v === String(L[tab] ?? ''))); };
  /** Зат кейіпкерлерде бас киім мен көзілдірік беті жасырылады */
  const heads = () => { const none = NO_HEAD.has(id); for (const b of tabs.children) if ('gh'.includes(b.dataset.k)) b.hidden = none; };
  function draw() {
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === tab));
    heads(); grid.className = 'lk-grid of-' + tab;
    const cell = (v, art, price, label) => h('button', { type: 'button', cls: 'lk-item' + (price ? ' locked' : ''), 'data-v': v, onclick: () => pick(tab, tab === 'a' ? v : v === '' ? null : Number(v)) }, h('span', { cls: 'lk-art' }, art), h('small', {}, label), price > 0 && h('span', { cls: 'price' }, coin(), String(price)));
    const paper = PAPER[avaAt(id) % 6], me = M => dressed(id, M), dot = c => h('i', { cls: 'lk-dot', style: 'background:' + c });
    const cells = {
      a: () => avatars.map(a => cell(a[0], pic('avatars/' + a[0]), 0, a[1])),
      h: () => [cell('', me({ ...L, h: undefined }), 0, t('lkNone')), ...HATS.map((n, i) => cell(String(i), me({ ...L, h: i }), 0, n))],
      g: () => [cell('', me({ ...L, g: undefined }), 0, t('lkNone')), ...GLASSES.map((n, i) => cell(String(i), me({ ...L, g: i }), 0, n))],
      m: () => [cell('', dot('#ffd53d'), 0, t('lkYellow')), ...TINTS.map(([n, ...c], i) => cell(String(i), dot(`rgb(${c.map(v => Math.round(v * 255))})`), 0, n))],
      b: () => [cell('', dot(paper), 0, t('lkNone')), ...BACKS.map(([f, n], i) => i < 6 ? cell(String(i), dot(f), 0, n) : cell(String(i), pic('look/b-' + f, 'full'), open('b' + i) ? 0 : itemPrice('b' + i), n))],
      f: () => [cell('', dot(paper), 0, t('lkNoFrame')), ...FRAMES.map((f, i) => f && cell(String(i), pic('look/f-' + f[0]), open('f' + i) ? 0 : itemPrice('f' + i), f[1])).filter(Boolean)]
    };
    grid.replaceChildren(...cells[tab]()); grid.scrollTop = 0; mark();
  }
  tabs.append(...['a', 'h', 'g', 'm', 'b', 'f'].map(k => h('button', { type: 'button', 'data-k': k, onclick: () => { undress(); show_(); tab = k; foot.replaceChildren(); draw(); } }, t('lk_' + k))));
  const dice = btn([icon('dice', 18), t('lkDice')], () => {
    const any = a => a[Math.floor(Math.random() * a.length)]; id = any(avatars)[0]; L = {};
    for (const [k, p] of [['h', .7], ['g', .55], ['m', .5], ['b', .85], ['f', .4]]) { const free = LOOK_SETS[k].map((x, n) => x && n).filter(n => n !== null && open(k + n)); if (free.length && Math.random() < p) L[k] = any(free); }
    foot.replaceChildren(); if (tab === 'h' || tab === 'g') tab = NO_HEAD.has(id) ? 'a' : tab; swap(); draw(); tell?.(id, looks());
    if (!calm() && view_.animate) view_.animate([{ transform: 'rotate(-7deg) scale(.9)' }, { transform: 'none' }], { duration: 380, easing: 'cubic-bezier(.2,1.42,.45,1)' });
  }, 'line sm');
  show_(); draw();
  return h('div', { cls: 'lk' }, h('div', { cls: 'lk-side' }, view_, dice, foot), h('div', { cls: 'lk-main' }, tabs, grid));
}
