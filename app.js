'use strict';
/* ---------- основа ---------- */
const $app = document.getElementById('app');
const SUBJ = ['physics','math','informatics','chemistry','biology','geography','history','kazakh','russian','english','other'];
const LETTERS = ['А', 'Ә', 'Б', 'В', 'Г', 'Ғ'];
const store = {
  get(k) { try { return sessionStorage.getItem(k) || localStorage.getItem(k); } catch { return null; } },
  set(k, v, keep) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); (keep ? localStorage : sessionStorage).setItem(k, v); } catch {} },
  del(k) { try { sessionStorage.removeItem(k); localStorage.removeItem(k); } catch {} }
};
store.del('oina_lang');
let user = null, token = store.get('oina_token');
try { user = JSON.parse(store.get('oina_user')); } catch {}
if (!token) user = null;
let draft = null;      // незаконченный тест в редакторе
let stopGame = null;   // останавливает таймеры при уходе со страницы
let view = 0;          // номер открытой страницы: ответы для старой страницы отбрасываются

function t(k, ...a) {
  return (I18N[k] || k).replace(/\{(\d)\}/g, (_, i) => a[i]);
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
function toast(m, transient=false) {
  const e = document.getElementById('toast');
  e.textContent = m; e.className = 'on'; e.classList.toggle('transient', transient);
  clearTimeout(toastTimer); toastTimer = setTimeout(() => e.className = '', 4000);
}
const errText = e => t(I18N['e_' + e.code] ? 'e_' + e.code : 'e_server');
function fail(code) { const e = new Error(code); e.code = code; return e; }

/** quiet: эфир кезінде аккаунт мерзімі бітсе де бет ауыспайды */
async function api(action, data = {}, quiet = false) {
  let r;
  try {
    // Без заголовков: так запрос остаётся «простым», и браузер не шлёт предварительную проверку CORS
    r = await (await fetch(window.OINA_API, { method: 'POST', body: JSON.stringify({ action, token, ...data }) })).json();
  } catch { throw fail('net'); }
  if (!r.ok) {
    if (r.code === 'auth' && !quiet) { signOut(); go('login'); }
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
/** Сервер жіберген соңғы мәліметті сақтау */
function keepUser(u) {
  if (!token) return;
  user = { ...user, ...u };
  let keep = false; try { keep = !!localStorage.getItem('oina_token'); } catch {}
  store.set('oina_user', JSON.stringify(user), keep);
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

/* ---------- шапка и маршруты ---------- */
function drawTop() {
  const p = location.hash.slice(2).split('/')[0];
  const a = (to, k, glyph) => h('a', { href: '#/' + to, 'aria-current': p === to ? 'page' : null }, icon(glyph,19), t(k));
  const nav = h('nav',{id:'nav'},a('', 'home','home'),a('catalog','catalog','grid'),a('stars','stars','bookmark'),a('live','live','signal'),
    user && [a('my','mine','folder'),a('saves','saves','history')], user && h('a',{href:'#/avatars',cls:'only-menu','aria-current':p==='avatars'?'page':null},icon('user',19),t('avatars')), user?.admin && h('a',{href:'#/admin',cls:'only-menu','aria-current':p==='admin'?'page':null},icon('shield',19),t('admin')));
  const toggle = h('button',{type:'button', cls:'burger','aria-label':t('menu'),'aria-expanded':'false','aria-controls':'nav',
    onclick:()=>{const open=nav.classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open));toggle.replaceChildren(icon(open?'close':'menu',24));}},icon('menu',24));
  nav.onclick=()=>{if(nav.classList.contains('open')) toggle.click();};
  document.getElementById('top').replaceChildren(h('div', { cls: 'wrap' },
    h('a', { cls: 'logo', href: '#/' }, h('img',{src:'assets/logo.svg?v=9',alt:''}), 'Ойна'), nav,
    h('div', { cls: 'who' }, user?.admin && h('a',{href:'#/admin',cls:'btn line sm to-admin','aria-label':t('admin'),title:t('admin'),'aria-current':p==='admin'?'page':null},icon('shield'),h('span',{},t('admin'))), user ? [h('a',{href:'#/avatars',cls:'btn line sm purse','aria-label':t('purse',user.coins||0),title:t('avatars'),'aria-current':p==='avatars'?'page':null},coin(),h('b',{},String(user.coins||0))), h('a', { href: '#/account',cls:'btn line sm me'+(user.avatar?' pic':''),'aria-label':user.name },user.avatar?face(user):icon('user'),h('span',{},user.name))]
      : [link(t('enter'),'login','quiet sm'), link([t('register'),icon('diagonal',16)],'register','sm')],toggle)));
}
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(document.getElementById('top'))) document.querySelector('#top .burger[aria-expanded="true"]')?.click();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') document.querySelector('#top .burger[aria-expanded="true"]')?.click();
});
const PAGES = { '': show=>home(show), catalog: show=>home(show,'catalog'), stars: show=>home(show,'stars'), my, saves: savesPage, login: loginPage, register: registerPage, recover: recoverPage, account, new: newPage, edit: editPage, test: testPage, play: playPage, admin: adminPage, avatars: avatarsPage, live: (...a) => withLive(() => livePage(...a)), host: (...a) => withLive(() => hostPage(...a)), history: (...a) => withHistory(() => historyPage(...a)) };
const PRIVATE = ['my', 'saves', 'account', 'new', 'edit', 'admin', 'avatars', 'history'];
/** Эфир коды тек керек кезде жүктеледі, сондықтан басқа беттерге салмақ қоспайды */
const ready = {};
const loadTag = (tag, props) => new Promise((ok, no) => { const e = h(tag, { ...props, onload: ok, onerror: () => { e.remove(); no(fail('net')); } }); document.head.append(e); });
const VER = '?' + (document.querySelector('script[src^="app.js"]').src.split('?')[1] || '');
/** Файлды бір-ақ рет жүктейді. Қате болса, келесі жолы қайта байқап көреді */
const need = name => ready[name] ||= (name.endsWith('.css') ? loadTag('link', { rel: 'stylesheet', href: name + VER }) : loadTag('script', { src: name + VER })).catch(e => { delete ready[name]; throw e; });
async function withLive(run) {
  await Promise.all([need('live.css'), need('sound.js'), need('live-net.js')]);
  await need('live.js');
  return run();
}
async function withHistory(run) { await Promise.all([need('live.css'), need('history.js'), need('sound.js').catch(() => {})]); return run(); }
/** Дыбыс файлы жүктелмесе де, ойын жүре береді */
const sfx = name => window.Sound?.play(name);
function soundButton(key) {
  const S = window.Sound; S?.use(key);
  const b = control('sound', t('sound'), () => { S?.toggle(key); draw(); });
  const draw = () => { const on = S ? S.isOn(key) : false; b.replaceChildren(icon(on ? 'sound' : 'mute', 21)); b.setAttribute('aria-pressed', String(on)); };
  draw(); return b;
}
function joinBand() {
  const i = h('input', { inputmode: 'numeric', autocomplete: 'off', maxlength: 9, placeholder: '000 000', 'aria-label': t('liveCode') });
  return h('form', { cls: 'join print', onsubmit: e => { e.preventDefault(); const v = i.value.replace(/\D/g, ''); go('live' + (v ? '/' + v : '')); } },
    icon('signal', 30), h('div', {}, h('h2', {}, t('liveT')), h('p', {}, t('liveP'))), i, h('button', { cls: 'btn' }, t('liveJoin')));
}
let onUser = null;     // эфирдегі ойыншы аккаунт жаңарғанын осыдан біледі
let afterLogin = '';
let lastTest = '', shown = null;
async function route() {
  document.querySelector('#toast.transient')?.classList.remove('on');
  document.querySelector('dialog.quick')?.close();
  if (stopGame) { stopGame(); stopGame = null; }
  const id = ++view;
  let [p, ...rest] = location.hash.slice(2).split('/');
  if (!Object.hasOwn(PAGES, p)) p = '';
  if (PRIVATE.includes(p) && !user) { afterLogin = location.hash.slice(2); return go('login'); }
  if (p === 'test' || p === 'play') lastTest = rest[0];
  $app.setAttribute('aria-busy', 'true');
  // Ескі бет жаңасы дайын болғанша тұрады, тек кідіріс ұзаса тастар секіреді
  const slow = setTimeout(() => { if (id === view) { document.body.classList.remove('playing'); $app.replaceChildren(loader()); } }, 350);
  const key = [p, ...rest].join('/');
  const show = (...k) => {
    clearTimeout(slow);
    if (id !== view) return false;
    const put = () => {
      document.body.classList.toggle('playing', p === 'play'); $app.removeAttribute('aria-busy');
      $app.replaceChildren(...k.flat().filter(Boolean)); if (shown !== key) { drawTop(); scrollTo(0, 0); } shown = key;
    };
    if (shown !== key && shown !== null && document.startViewTransition && !calm() && !document.hidden) { const v = document.startViewTransition(put); v.finished.catch(() => {}); v.ready.catch(() => {}); v.updateCallbackDone.catch(() => {}); return v.updateCallbackDone.then(() => true); }
    put(); return true;
  };
  document.title = 'Ойна';
  try { await PAGES[p](show, ...rest); } catch (e) {
    if (!e.code) console.error(e);
    if (e.code !== 'auth') await show(h('div', { cls: 'wrap page' }, h('div', { cls: 'empty' }, h('p', {}, errText(e)), btn(t('retry'), route))));
  }
  clearTimeout(slow);
  if (id === view && !$app.contains(document.activeElement)) $app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (draft && draft.dirty) e.preventDefault(); });

/* ---------- дайын ойындар ---------- */
const sample = id => SAMPLES.find(z => z.card.id === id);
const getTest = async id => sample(id) ? structuredClone(sample(id)) : api('getTest', { id });
const getSaves = async () => (await api('saves')).saves.map(z => ({ ...z, card: z.card || (sample(z.test) || {}).card })).filter(z => z.card);

/* ---------- каталог ---------- */
const size = c => c.questions ? t('nQ', c.questions) : t('nP', c.pairs || 0);
const named = (svg, id) => { if (id === lastTest) svg.style.viewTransitionName = 'cover'; return svg; };
let stars = new Set();
try { stars = new Set(JSON.parse(localStorage.getItem('oina_stars') || '[]')); } catch {}
function favorite(c, refresh) {
  const button = h('button',{cls:'favorite', type:'button','aria-label':t('favorite',c.title),
    'aria-pressed':String(stars.has(c.id)),onclick:()=>{
      const add = !stars.has(c.id);
      if(add) stars.add(c.id); else stars.delete(c.id);
      button.setAttribute('aria-pressed',String(add));
      try { localStorage.setItem('oina_stars',JSON.stringify([...stars])); toast(t(add?'starAdded':'starRemoved'),true); }
      catch { toast(t('temporary')); }
      refresh?.();
    }},icon('bookmark',19));
  return button;
}
function cardEl(c, tools, refresh) {
  const art = named(cover(c.subject,c.id),c.id);
  return h('article', { cls: 'card' },
    h('a', { href:'#/test/'+c.id, onclick:()=>{document.querySelectorAll('.cover').forEach(z=>z.style.viewTransitionName='');art.style.viewTransitionName='cover';} },
      h('div',{cls:'plank'},art),
      h('div',{cls:'info'}, h('span',{cls:'subject'},t('s_'+c.subject)), h('h3',{},rich(c.title)),
        h('div',{cls:'stats'}, h('span',{},icon('cap',17),c.grade?t('gr',c.grade):t('allGr')),h('span',{},icon('list',16),size(c))),
        !tools && c.author && c.author!=='Ойна' && h('p',{cls:'hint'},t('author',c.author)))),
    tools || favorite(c,refresh));
}
const subjectSelect = (v, all) => h('select', {}, all && h('option', { value: '' }, t('allSubj')),
  SUBJ.map(x => h('option', { value: x, selected: x === v }, t('s_' + x))));
const gradeSelect = (v, empty) => h('select', {}, h('option', { value: '' }, t(empty)),
  Array.from({ length: 11 }, (_, i) => h('option', { value: String(i + 1), selected: String(i + 1) === v }, t('gr', i + 1))));

const modes = ['quiz','pairs','race'];
function quickPlay(m, tests) {
  const choices = tests.filter(c=>m==='pairs' ? c.questions>=2 || c.pairs>=2 : c.questions >= (m==='race'?4:1));
  const topic = h('select',{},choices.map(c=>h('option',{value:c.id},c.title+(c.grade?' · '+t('gr',c.grade):''))));
  const raceSettings=()=>settings('race',Math.floor(choices[topic.selectedIndex].questions/2));
  if(m==='race')topic.onchange=()=>dialog.querySelector('.race-settings').replaceWith(raceSettings());
  const dialog = h('dialog',{cls:'quick mode-'+m,'aria-labelledby':'modeTitle',onclose:()=>dialog.remove()},
    h('button',{cls:'close',type:'button','aria-label':t('close'),onclick:()=>dialog.close()},icon('close')),
    modeArt(m),h('h2',{id:'modeTitle'},t(m)),h('p',{},t(m+'P')),h('label',{},t('topic'),topic),
    m==='quiz'?settings('quiz'):m==='race'?raceSettings():null,
    btn([icon('play',16),t('start')],()=>{dialog.close();go('play/'+topic.value+'/'+m);}));
  document.body.append(dialog);
  dialog.showModal();
  topic.focus();
}
const teamNames=['','','',''];
function settings(mode,limit=4) {
  const quiz = mode==='quiz';
  const values = quiz ? ['10','20','40','0'] : ['2','3','4'].filter(v=>Number(v)<=limit);
  const select = h('select',{onchange:()=>opts[mode]=select.value}, values.map(v=>h('option',{value:v,selected:v===(values.includes(opts[mode])?opts[mode]:values.at(-1))},
    quiz?(v==='0'?t('noTime'):t('sec',v)):v)));
  if(quiz)return h('label',{},t('time'),select);
  const names=h('div',{cls:'team-names'});
  const render=()=>names.replaceChildren(...Array.from({length:Number(select.value)},(_,i)=>
    h('input',{maxlength:24,placeholder:t('team',i+1),'aria-label':t('team',i+1),value:teamNames[i],
      oninput:e=>teamNames[i]=e.target.value.trim()})));
  select.addEventListener('change',render);render();
  return h('div',{cls:'race-settings'},h('label',{},t('teams'),select),
    h('details',{},h('summary',{},t('teamNames')),names));
}
/* Үш сұрақтан тұратын қысқа ойын. Нәтиже аккаунтқа жазылмайды. */
function sampler() {
  const trigger=h('button',{cls:'ask-me',type:'button','aria-expanded':'false','aria-controls':'mini'},t('miniStart'),icon('arrow',20));
  const stage=h('section',{id:'mini',hidden:true,'aria-label':t('miniName')});
  const frame=h('div',{cls:'studio'},figure(),trigger,stage);
  const bank=[['S-1',2],['S-4',1],['S-3',2]].map(([id,i])=>sample(id).test.questions[i]);
  let index=0,score=0;
  function close(){
    trigger.setAttribute('aria-expanded','false');
    frame.classList.remove('live');
    stage.hidden=true;
    trigger.focus({preventScroll:true});
  }
  const dismiss=()=>h('button',{type:'button',cls:'close','aria-label':t('close'),onclick:close},icon('close'));
  function show(...items){
    stage.replaceChildren(h('div',{cls:'sheet'},dismiss(),items));
    stage.querySelector('h2').focus({preventScroll:true});
  }
  function ask(){
    if(index>=bank.length){
      show(h('span',{cls:'mini-meta'},t('resT')),h('h2',{tabindex:-1},t('correctN',score,bank.length)),
        h('div',{cls:'row'},btn(t('again'),start),btn(t('chooseGame'),()=>{close();frame.closest('.hero').querySelector('.browse').click();},'line')));
      return;
    }
    const question=bank[index], order=shuffle(question.options.map((_,i)=>i));
    const feedback=h('div',{cls:'feedback','aria-live':'polite'});
    const buttons=order.map(i=>h('button',{type:'button',cls:'pick',onclick:()=>{
      const good=i===question.correct;
      if(good)score++;
      buttons.forEach((b,k)=>{
        b.disabled=true;
        if(order[k]===question.correct)b.classList.add('good');
        else if(order[k]===i)b.classList.add('miss');
      });
      const next=btn([t(index===bank.length-1?'finish':'next'),icon('arrow',17)],()=>{index++;ask();},'sm');
      feedback.replaceChildren(h('span',{},good?t('right_'):t('miniCorrect',question.options[question.correct])),next);
      next.focus({preventScroll:true});
    }},rich(question.options[i])));
    show(h('span',{cls:'mini-meta'},t('question',index+1,bank.length)),h('h2',{tabindex:-1},rich(question.text)),
      h('div',{cls:'picks'},buttons),feedback);
  }
  function start(){
    index=score=0;trigger.setAttribute('aria-expanded','true');
    frame.classList.add('live');stage.hidden=false;ask();
  }
  trigger.onclick=start;
  frame.querySelector('.portrait').onclick=start;
  stage.onkeydown=e=>{if(e.key==='Escape')close();};
  return frame;
}
function banner(){
  const stage=sampler();
  const intro=h('div',{cls:'intro'},h('h1',{},t('heroT'),' ',h('em',{},t('heroEnd'))),h('p',{},t('heroP')),
    h('div',{cls:'row'},btn([icon('play',16),t('chooseGame')],()=>{
      const cat=document.getElementById('games');
      cat.scrollIntoView({behavior:calm()?'instant':'smooth'});cat.focus({preventScroll:true});
    },'browse'),link([icon('plus',20),t('create')],'new','create')));
  const hero=h('section',{cls:'hero print'},intro,stage);
  hero.addEventListener('pointermove',e=>{
    if(calm()||e.pointerType!=='mouse')return;
    const r=hero.getBoundingClientRect();
    hero.style.setProperty('--dx',((e.clientX-r.x)/r.width-.5)*20+'px');
    hero.style.setProperty('--dy',((e.clientY-r.y)/r.height-.5)*16+'px');
  });
  hero.addEventListener('pointerleave',()=>{
    hero.style.removeProperty('--dx');hero.style.removeProperty('--dy');
  });
  return hero;
}
function displaySwitch(out){
  const switcher=h('div',{cls:'switch',role:'group','aria-label':t('layout')});
  function activate(layout){
    out.classList.toggle('compact',layout==='list');
    for(const child of switcher.children)child.setAttribute('aria-pressed',String(child.dataset.layout===layout));
  }
  for(const layout of ['grid','list']){
    switcher.append(h('button',{type:'button','data-layout':layout,title:t(layout),'aria-label':t(layout),
      onclick:()=>{activate(layout);store.set('oina_view',layout,true);}},icon(layout,18)));
  }
  activate(store.get('oina_view')==='list'?'list':'grid');
  return switcher;
}
const filters = {q:'',subject:'',grade:''};
async function home(show,page='home') {
  const main=page==='home', favorites=page==='stars';
  const find=h('input',{type:'search',placeholder:t('search'), 'aria-label':t('search')});
  const gr=gradeSelect('','allGr'), subj=subjectSelect('',true);
  gr.setAttribute('aria-label',t('grade'));subj.setAttribute('aria-label',t('subject'));
  const state=favorites?{q:'',subject:'',grade:''}:filters;
  find.value=state.q;gr.value=state.grade;subj.value=state.subject;
  const count=h('span',{cls:'counter','aria-live':'polite'}), out=h('div'), note=h('p',{cls:'hint loading',role:'status'},t('loadingMore'));
  const own=[1,4,2,6,3,5,7].map(i=>sample('S-'+i).card);
  let tests=own;
  const draw=()=>{
    Object.assign(state,{q:find.value,subject:subj.value,grade:gr.value});
    const w=find.value.trim().toLowerCase();
    const list=tests.filter(c=>(!favorites||stars.has(c.id)) &&
      (!w||[c.title,c.author,c.owner,c.id,t('s_'+c.subject)].join(' ').toLowerCase().includes(w)) &&
      (!subj.value || c.subject===subj.value) && (!gr.value || String(c.grade)===gr.value));
    count.textContent='('+list.length+')';
    const noFav=favorites&&!tests.some(c=>stars.has(c.id));
    out.replaceChildren(list.length?h('div',{cls:'grid'},list.map(c=>cardEl(c,null,favorites?draw:null))):
      h('div',{cls:'empty'},icon(noFav?'bookmark':'search',36),h('p',{},t(noFav?'emptyStars':'notFoundList')),
        noFav?link(t('toCatalog'),'catalog'):btn(t('reset'),()=>{find.value=gr.value=subj.value='';draw();})));
  };
  const load=async()=>{
    note.replaceChildren(t('loadingMore'));
    try {tests=[...(await api('list')).tests,...own];note.replaceChildren();draw();}
    catch(e){note.replaceChildren(t('offline'),' ',h('button',{type:'button',cls:'linkish',onclick:load},t('retry')));}
  };
  find.oninput=gr.onchange=subj.onchange=draw;
  draw();
  await show(h('div',{cls:'wrap '+(main?'home':'page')},main && [banner(),
    h('section',{cls:'kinds','aria-label':t('modesT')},modes.map(m=>h('button',{type:'button',cls:'kind print mode-'+m,onclick:()=>quickPlay(m,tests)},
      modeArt(m),h('span',{},h('strong',{},t(m+'Short')),h('small',{},t(m+'Hint'))),h('i',{},icon('arrow',20))))),joinBand()],
    h('section',{id:'games',tabindex:'-1'},h('div',{cls:'cat-head'},
      h(main?'h2':'h1',{},t(favorites?'stars':'catalogT'),count),
      h('div',{cls:'filters'},h('div',{cls:'search'},icon('search',20),find),subj,gr,displaySwitch(out))),
      favorites&&h('p',{cls:'hint local'},t('local')),out,note)));
  load();
}

/* ---------- вход и регистрация ---------- */
function field(label, props, hint) { const i = h('input', props); return [h('label', {}, label, i, hint && h('span', { cls: 'hint' }, hint)), i]; }
function formPage(show, title, kids, button, submit, foot) {
  const err = h('p', { cls: 'err', role: 'alert' }), b = h('button', { cls: 'btn' }, button);
  show(h('div', { cls: 'wrap auth' }, h('div',{cls:'auth-art print'},figure()), h('form', { cls: 'form', onsubmit: async e => {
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
  formPage(show, t('enterT'), [l, p, r], t('enter'), async () => {
    signIn(await api('login', { login: li.value, key: await passKey(li.value, pi.value) }), ri.checked); enterDone();
  }, [h('a', { href: '#/recover' }, t('forgot')), h('p', {}, t('noAcc') + ' ', h('a', { href: '#/register' }, t('register')))]);
}
function registerPage(show) {
  const [n, ni] = field(t('name'), { autocomplete: 'name', required: true, maxlength: 60 }, t('nameHint'));
  const [l, li] = field(t('login'), loginProps, t('loginHint'));
  const [p, pi] = field(t('password'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  const [r, ri] = rememberBox();
  formPage(show, t('regT'), [h('p', {}, t('regP')), n, l, p, r], t('register'), async () => {
    if (!/^[a-z][a-z0-9._-]{2,29}$/i.test(li.value.trim())) throw fail('login_format');
    signIn(await api('register', { name: ni.value, login: li.value, key: await passKey(li.value, pi.value) }), ri.checked);
    toast(t('welcome', user.id)); enterDone();
  }, h('p', {}, t('hasAcc') + ' ', h('a', { href: '#/login' }, t('enter'))));
}
function recoverPage(show, login = '') {
  const [l, li] = field(t('login'), { ...loginProps, value: login }), [c, ci] = field(t('code'), { required: true, autocomplete: 'one-time-code' });
  const [p, pi] = field(t('newPass'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  formPage(show, t('recT'), [h('p', {}, t('recP')), l, c, p], t('changePass'), async () => {
    signIn(await api('recover', { login: li.value, code: ci.value, key: await passKey(li.value, pi.value) }), false);
    toast(t('passChanged')); go('');
  });
}
function account(show) {
  const [o, oi] = field(t('oldPass'), { type: 'password', autocomplete: 'current-password', required: true });
  const [p, pi] = field(t('newPass'), { type: 'password', autocomplete: 'new-password', required: true, minlength: 8 }, t('passHint'));
  formPage(show, user.name, [h('div', { cls: 'self' }, face(user, 'large'), h('div', {}, h('p', { cls: 'hint' }, t('yourId')), h('p', { cls: 'idbox' }, user.id), link(t('changeAva'), 'avatars', 'line sm'))),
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
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('mine')), link([icon('plus'),t('create')], 'new')),
    tests.length ? h('div', { cls: 'grid' }, tests.map(c => cardEl(c, h('div', { cls: 'tools' }, h('div', { cls: 'full' }, pubTag(c)),
      link(t('edit'), 'edit/' + c.id, 'sm'), pubBtn(c, draw), delBtn(async () => {
        await api('deleteTest', { id: c.id }); tests.splice(tests.indexOf(c), 1); toast(t('deleted')); draw();
      })))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noMine')), link([icon('plus'),t('create')], 'new'))));
  draw();
}

/* ---------- сохранения ---------- */
const pastTabs = on => h('div', { cls: 'switch words past', role: 'navigation', 'aria-label': t('saves') }, [['saves', 'saves'], ['history', 'history']].map(([to, k]) => h('a', { href: '#/' + to, 'aria-current': on === to ? 'page' : null }, t(k))));
async function savesPage(show) {
  const saves = await getSaves();
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('saves')), pastTabs('saves')),
    saves.length ? saves.map(x => h('div', { cls: 'sv' }, h('div', { cls: 'plank' }, cover(x.card.subject, x.card.id)),
      h('div', {}, h('h3', {}, rich(x.card.title)), h('p', {}, t(x.mode) + ' ', x.state && h('span', { cls: 'tag on' }, t('unfinished'))),
        x.invalid && h('p',{cls:'err'},t('invalidSave')), x.games > 0 && h('p', { cls: 'hint' }, (x.mode === 'race' ? '' : t('best', x.best) + '. ' + t('last', x.last) + '. ') + t('games', x.games))),
      h('div', { cls: 'row' }, x.state ? link(t('cont'), `play/${x.card.id}/${x.mode}/go`, 'sm') : link(t('again'), 'test/' + x.card.id, 'line sm'),
        delBtn(async () => { await api('deleteSave', { test: x.card.id, mode: x.mode }); saves.splice(saves.indexOf(x), 1); toast(t('deleted')); draw(); }))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noSaves')), link(t('toCatalog'), 'catalog'))));
  draw();
}

/* ---------- страница игры ---------- */
const pairsOf = x => {
  const p = x.pairs.length >= 2 ? x.pairs : x.questions.filter(q => !isTf(q)).map(q => ({ left: q.text, right: q.options[q.correct] }));
  const seen = new Set();
  return p.filter(a => !seen.has(a.left) && seen.add(a.left));
};
const opts = { quiz: '20', race: '2' };
async function testPage(show, id) {
  const { card, test } = await getTest(id);
  document.title = test.title + ' | Ойна';
  const own = user && user.id === card.owner, n = test.questions.length;
  const mode = (m, ok, why, extra) => h('section', { cls: 'kind mode mode-' + m }, modeArt(m), h('h3', {}, t(m)), h('p', {}, t(m + 'P')), extra,
    ok ? link([icon('play',16),t('start')], `play/${id}/${m}`) : h('p', { cls: 'hint' }, why));
  const rep = btn(t('report'), () => user ? busy(rep, async () => { await api('report', { id }); toast(t('reported')); }) : go('login'), 'line sm');
  show(h('div', { cls: 'wrap page' },
    link([icon('back',17), t('catalog')],'catalog','back'), h('div', { cls: 'test-top' }, h('div', { cls: 'tt' }, h('h1', {}, rich(test.title)),
      test.description && h('p', {}, rich(test.description)),
      h('p', {}, [t('s_' + card.subject), card.grade && t('gr', card.grade), n ? t('nQ', n) : t('nP', test.pairs.length)].filter(Boolean).join(', ')),
      h('p', {}, t('author', card.author) + (card.owner ? ' (' + card.owner + ')' : ''))), h('div', { cls: 'plank' }, named(cover(card.subject, id), id))),
    h('h2', {}, t('modesT')),
    h('div', { cls: 'modes' },
      mode('quiz', n >= 1, t('fewQ', 1), settings('quiz')),
      mode('pairs', pairsOf(test).length >= 2, t('fewP')),
      mode('race', n >= 4, t('fewQ', 4), settings('race',Math.max(2,Math.floor(n/2))))),
    n >= 1 && h('section', { cls: 'join print' }, icon('signal', 30), h('div', {}, h('h2', {}, t('liveHostT')), h('p', {}, t('liveHostP'))), link([icon('play', 16), t('liveHost')], 'host/' + id)),
    h('div', { cls: 'row foot' }, own && link(t('edit'), 'edit/' + id, 'sm'), card.public === 'yes' && btn(t('copyLink'), () => copy(location.href), 'line sm'),
      !own && btn(t('makeCopy'), () => { draft = { id: '', test, public: false, dirty: true }; go('edit'); }, 'line sm'),
      btn(t('download'), () => saveFile(id + '.json', JSON.stringify(test, null, 2), 'application/json'), 'line sm'), !own && card.owner && rep)));
}

/* ---------- создание ---------- */
/** Дұрыс па, бұрыс па: жауаптар орны ауыспайды, мәтіні тест тіліне сай */
const TF = { kk: ['Дұрыс', 'Бұрыс'], en: ['True', 'False'], ru: ['Верно', 'Неверно'] };
const TF_YES = /^(дұрыс|рас|иә|шын|true|верно|правда|да)$/i, TF_NO = /^(бұрыс|жалған|жоқ|өтірік|false|неверно|ложь|нет)$/i;
const isTf = q => q.kind === 'tf';
const optionOrder = q => { const all = q.options.map((_, i) => i); return isTf(q) ? all : shuffle(all); };
const optionMark = (q, k) => isTf(q) ? icon(k ? 'close' : 'tick', 22) : LETTERS[k];
const blankTf = lang => ({ kind: 'tf', text: '', options: [...TF[lang] || TF.kk], correct: 0, explanation: '' });
const blankQ = () => ({ text: '', options: ['', '', '', ''], correct: 0, explanation: '' });
const blank = () => ({ title: '', description: '', subject: 'physics', grade: '', lang: 'kk', questions: [blankQ()], pairs: [] });
/** ЖИ бір сұраныста 10 сұраққа дейін жазады, көбірек керек болса бірнеше рет сұраймыз */
async function generate(a, step) {
  let all = null;
  while (!all || all.questions.length < a.count) {
    const had = all ? all.questions.length : 0;
    step(had);
    let r;
    try { r = (await api('generate', { ...a, count: Math.min(10, a.count - had), avoid: all ? all.questions.map(q => q.text) : a.avoid || [] })).test; }
    catch (e) { if (all) { toast(errText(e)); break; } throw e; }
    if (!all) all = r;
    else {
      const seen = new Set(all.questions.map(q => q.text)), more = r.questions.filter(q => !seen.has(q.text));
      if (!more.length) break;
      all.questions.push(...more);
    }
  }
  all.questions = all.questions.slice(0, a.count);
  return all;
}
function openDraft(test) { draft = { id: '', test: Object.assign(blank(), test), public: false, dirty: true }; go('edit'); }

function newPage(show) {
  const file = h('input', { type: 'file', accept: '.json,.csv,.xlsx', hidden: true, onchange: async () => {
    const f = file.files[0]; file.value = '';
    if (f) try { openDraft(await readTest(f)); } catch (e) { console.warn(e); toast(errText(e.code ? e : fail('bad_test'))); }
  } });
  const [tp, ti] = field(t('topic'), { maxlength: 300 });
  const sj = subjectSelect('physics'), gr = gradeSelect('', 'anyGr');
  const ln = h('select', {}, [['kk', 'Қазақша'], ['en', 'English']].map(([v, l]) => h('option', { value: v }, l)));
  const cn = h('select', {}, [5, 10, 15, 20, 30].map(x => h('option', { value: String(x), selected: x === 10 }, String(x))));
  const kd = h('select', {}, ['mc', 'tf', 'mix'].map(k => h('option', { value: k }, t('kind_' + k))));
  const ask = () => ({ kind: kd.value, topic: ti.value.trim(), subject: sj.value, grade: gr.value, lang: ln.value, count: Number(cn.value) });
  const need = () => { if (ti.value.trim().length < 3) { toast(t('e_no_topic')); ti.focus(); return false; } return true; };
  const answer = h('textarea', {}), row = h('div', { cls: 'pits', hidden: true });
  const progress = (n, all) => { row.hidden = false; if (row.children.length !== all) row.replaceChildren(...Array.from({ length: all }, () => h('i', { cls: 'pit' }))); [...row.children].forEach((e, i) => { e.className = 'pit' + (i < n ? ' full' : i < n + 10 ? ' hop' : ''); e.style.cssText = `--c:${BALLS[i % 4]};--k:${DARK[i % 4]};--i:${i % 10}`; }); };
  const gen = btn(t('generate'), () => need() && busy(gen, async () => { const at = view, z = await generate(ask(), n => { gen.textContent = t('genStep', n, cn.value); progress(n, Number(cn.value)); }); if (at === view) openDraft(z); else { draft = { id: '', test: Object.assign(blank(), z), public: false, dirty: true }; toast(t('genReady')); } }, t('genStep', 0, cn.value)).then(() => { row.hidden = true; }));
  show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('newT'))), h('div', { cls: 'ways' },
    h('section', { cls: 'way ai' }, modeArt('spark'), h('h2', {}, t('byAi')), h('p', {}, t(user.ai ? 'byAiP' : 'aiOff')), tp,
      h('div', { cls: 'two' }, h('label', {}, t('subject'), sj), h('label', {}, t('grade'), gr), h('label', {}, t('testLang'), ln), h('label', {}, t('count'), cn), h('label', {}, t('kind'), kd)),
      user.ai ? [row, gen] : [btn(t('copyPrompt'), () => need() && copy(prompt_(ask())), 'line'), h('label', {}, t('pasteAns'), answer),
        btn(t('openAns'), () => { try { openDraft(fromJson(answer.value)); } catch (e) { toast(t('e_bad_test')); } })]),
    h('section', { cls: 'way file' }, modeArt('file'), h('h2', {}, t('fromFile')), h('p', {}, t('fromFileP')), file, h('button', { type: 'button', cls: 'linkish', style: 'text-align:left', onclick: () =>
      saveFile('oina-ulgi.csv', '\ufeff' + ('Сұрақ;Дұрыс жауап;Қате 1;Қате 2;Қате 3;Қате 4;Түсіндірме\r\nКүш қандай бірлікпен өлшенеді?;Ньютон;Джоуль;Ватт;Паскаль;;Бірлік Исаак Ньютонның құрметіне аталған\r\nДыбыс вакуумда тарайды;Бұрыс;;;;;Дыбысқа орта керек'), 'text/csv') }, t('template')),
      btn(t('choose'), () => file.click())),
    h('section', { cls: 'way hand' }, modeArt('pen'), h('h2', {}, t('byHand')), h('p', {}, t('byHandP')), btn(t('openForm'), () => { if (!draft || draft.id || !draft.dirty) draft = { id: '', test: blank(), public: false }; go('edit'); })))));
}
function prompt_(a) {
  return `Мектеп тестін құрастыр. Тақырып: ${a.topic}. Пән: ${t('s_' + a.subject)}. Сынып: ${a.grade || 'кез келген'}. Тест тілі: ${{ kk: 'қазақ тілі', en: 'ағылшын тілі' }[a.lang]}. Сұрақ саны: ${a.count}. Жұп саны: ${Math.min(12, a.count)}.
${a.kind === 'tf' ? 'Барлық сұрақ «дұрыс па, бұрыс па» түрінде болсын.' : a.kind === 'mix' ? 'Таңдау сұрақтары мен «дұрыс па, бұрыс па» сұрақтарын араластыр.' : ''} ${a.kind === 'mc' ? '' : `«Дұрыс па, бұрыс па» сұрағы: text бір анық тұжырым, "kind":"tf", options дәл ["${TF[a.lang][0]}","${TF[a.lang][1]}"], correct 0 (дұрыс) не 1 (бұрыс), жартысына жуығы бұрыс болсын.`}
Таңдау сұрағында дәл бір дұрыс жауап және шындыққа ұқсас үш қате жауап болсын. correct өрісі: дұрыс жауаптың нөмірі, санау 0-ден басталады, оны әр сұрақта өзгертіп отыр. Формулаларды $ белгілерінің арасына LaTeX түрінде жаз, бөлшекті \\frac арқылы жаз, JSON ішінде кері қиғаш сызықты екі рет жаз. Жұптар: термин және қысқа анықтама немесе формула, қайталанбасын.
Тек JSON қайтар, түсіндірме жазба, дәл мына үлгімен:
{"title":"","subject":"${a.subject}","grade":"${a.grade}","lang":"${a.lang}","questions":[{"text":"","options":["","","",""],"correct":0,"explanation":""}],"pairs":[{"left":"","right":""}]}`;
}

/* ---------- чтение файлов ---------- */
function fromJson(text) {
  const a = text.indexOf('{'), b = text.lastIndexOf('}');
  const x = JSON.parse(text.slice(a, b + 1)), str = v => v === undefined || v === null ? '' : String(v);
  const questions = (Array.isArray(x.questions) ? x.questions : []).filter(q => q && Array.isArray(q.options)).slice(0, 300)
    .map(q => {
      const o = q.options.slice(0, 6).map(str), yes = TF_YES.test(o[0]) && TF_NO.test(o[1]) && o.filter(Boolean).length === 2;
      return { ...(q.kind === 'tf' || yes ? { kind: 'tf' } : {}), text: str(q.text), options: yes || q.kind === 'tf' ? o.slice(0, 2) : o, correct: Number(q.correct) || 0, explanation: str(q.explanation) };
    });
  const pairs = (Array.isArray(x.pairs) ? x.pairs : []).filter(Boolean).slice(0, 200).map(p => ({ left: str(p.left), right: str(p.right) }));
  if (!questions.length && !pairs.length) throw fail('bad_test');
  return { title: str(x.title), description: str(x.description), subject: SUBJ.includes(x.subject) ? x.subject : 'other', grade: str(x.grade),
    lang: x.lang === 'en' ? 'en' : 'kk', questions, pairs };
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
  // «Дұрыс» не «Бұрыс» деген жалғыз жауап: шын-жалған сұрағы
  const tf = r => !r.slice(3, 6).some(Boolean) && (TF_YES.test(r[1]) || TF_NO.test(r[1])) && (!r[2] || TF_YES.test(r[2]) || TF_NO.test(r[2]));
  const questions = rows.filter(r => tf(r) || r.slice(2, 6).some(Boolean)).slice(0, 300).map(r => {
    if (tf(r)) return { kind: 'tf', text: r[0], options: [...TF.kk], correct: TF_YES.test(r[1]) ? 0 : 1, explanation: r[6] };
    const o = shuffle([...new Set(r.slice(1, 6).filter(Boolean))]);
    return { text: r[0], options: o, correct: o.indexOf(r[1]), explanation: r[6] };
  });
  // Строки без неверных ответов становятся парами
  const pairs = rows.filter(r => !tf(r) && !r.slice(2, 6).some(Boolean)).map(r => ({ left: r[0], right: r[1] }));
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
    const r = await getTest(id);
    if (r.card.owner !== user.id) throw fail('not_found');
    draft = { id, test: r.test, public: r.card.public === 'yes', hidden: r.card.public === 'hidden' };
  }
  if (!draft) return go('new');
  if (!id && draft.id) return go('edit/' + draft.id);
  const d = draft, x = d.test;
  if (x.lang !== 'en') x.lang = 'kk';
  let later; const touch = () => { d.dirty = true; clearTimeout(later); later = setTimeout(tick, 150); };
  const bind = (o, k, el) => { el.value = o[k] ?? ''; el.addEventListener('input', () => { o[k] = el.value; touch(); }); return el; };
  const ln = h('select', {}, [['kk', 'Қазақша'], ['en', 'English']].map(([v, l]) => h('option', { value: v }, l)));
  const qs = h('div'), ps = h('div'), count = h('span', { cls: 'hint' });
  // Тест тілі ауысса, «Дұрыс/Бұрыс» сөздері де ауысады
  ln.addEventListener('change', () => x.questions.forEach((q, i) => { if (isTf(q)) { q.options = [...TF[x.lang]]; qs.children[i].querySelectorAll('.tf-word').forEach((e, k) => { e.textContent = q.options[k]; }); } }));
  const beads = h('div', { cls: 'pits beads' });
  const good = q => q.text.trim() && (q.options[q.correct] || '').trim() && new Set(q.options.map(o => o.trim()).filter(Boolean)).size >= 2;
  const tick = () => {
    count.textContent = ' ' + x.questions.length;
    while (beads.children.length > x.questions.length) beads.lastChild.remove();
    x.questions.forEach((q, i) => {
      const b = beads.children[i] || beads.appendChild(h('button', { type: 'button', cls: 'pit', onclick: () => { const e = qs.children[i]; e.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); e.querySelector('textarea').focus({ preventScroll: true }); } }));
      b.setAttribute('aria-label', t('qN', i + 1)); b.style.cssText = `--c:${BALLS[i % 4]};--k:${DARK[i % 4]}`; b.classList.toggle('full', !!good(q));
    });
  };

  function qEl(q) {
    if (isTf(q)) q.options = [...TF[x.lang]]; else while (q.options.length < 4) q.options.push('');
    const group = 'q' + Math.random().toString(36).slice(2), prev = h('div', { cls: 'preview', hidden: true }), num = h('h3');
    const look = () => {
      const any = [q.text, ...q.options, q.explanation].some(z => /\$[^$]+\$/.test(z));
      prev.hidden = !any;
      if (any) prev.replaceChildren(h('p', {}, rich(q.text)), ...q.options.filter(Boolean).map(o => h('p', {}, rich(o))), q.explanation ? h('p', { cls: 'hint' }, rich(q.explanation)) : '');
    };
    const area = (k, ph) => h('label', {}, ph, bind(q, k, h('textarea', { oninput: () => look(), maxlength: 1000 })));
    const el = h('section', { cls: 'panel q' }, h('div', { cls: 'qh' }, num, btn(t('del'), () => { x.questions.splice(x.questions.indexOf(q), 1); el.remove(); touch(); renum(); }, 'bad sm')),
      area('text', t('qText')), isTf(q) ? h('div', { cls: 'opts tf', role: 'group', 'aria-label': t('tfHint') }, q.options.map((o, i) => h('label', { cls: 'check' }, h('input', { type: 'radio', name: group, checked: q.correct === i, onchange: () => { q.correct = i; touch(); } }), icon(i ? 'close' : 'tick', 20), h('span', { cls: 'tf-word' }, o)))) :
      h('div', { cls: 'opts' }, q.options.map((o, i) => h('div', { cls: 'opt', style: `--c:${BALLS[i % 4]}` }, h('b', { 'aria-hidden': 'true' }, LETTERS[i]),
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
  const aiT = h('input', { maxlength: 300, 'aria-label': t('topic'), placeholder: t('topic') });
  const aiB = btn(t('aiAdd'), () => {
    const topic = aiT.value.trim() || x.title.trim();
    if (topic.length < 3) { toast(t('e_no_topic')); return aiT.focus(); }
    busy(aiB, async () => {
      const z = await generate({ topic, subject: x.subject, grade: x.grade, lang: x.lang, count: 5, avoid: x.questions.map(q => q.text).filter(Boolean) }, () => {});
      for (const q of [...x.questions]) if (!q.text.trim() && !q.options.some(o => o.trim())) { qs.children[x.questions.indexOf(q)].remove(); x.questions.splice(x.questions.indexOf(q), 1); }
      x.questions.push(...z.questions); const els = z.questions.map(qEl); qs.append(...els); renum(); touch();
      toast(t('aiAdded', z.questions.length)); els[0] && els[0].scrollIntoView({ block: 'center' });
    }, t('generating'));
  }, 'line');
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
      h('label', {}, t('subject'), bind(x, 'subject', subjectSelect())), h('label', {}, t('grade'), bind(x, 'grade', gradeSelect('', 'anyGr'))), h('label', {}, t('testLang'), bind(x, 'lang', ln)),
      h('label', { cls: 'wide' }, t('descr'), bind(x, 'description', h('input', { maxlength: 500 })))),
    h('h2', { cls: 'sect' }, t('questions'), count), h('p', { cls: 'hint' }, t('optHint')), qs,
    h('div', { cls: 'row', style: 'margin-top:16px' }, [['addQ', blankQ], ['addTf', () => blankTf(x.lang)]].map(([label, make]) => btn([icon('plus', 18), t(label)], () => {
      if (x.questions.length >= 300) return toast(t('e_too_big'));
      const q = make(); x.questions.push(q); const e = qEl(q); qs.append(e); renum(); touch(); e.querySelector('textarea').focus();
    }, 'line'))), user.ai && h('div', { cls: 'aiadd' }, aiT, aiB),
    h('h2', { cls: 'sect' }, t('pairsT')), h('p', { cls: 'hint' }, t('pairsH')), ps,
    h('div', { style: 'margin-top:14px' }, btn(t('addP'), () => { const p = { left: '', right: '' }; x.pairs.push(p); const e = pEl(p); ps.append(e); touch(); e.querySelector('input').focus(); }, 'line'))),
  h('div', { cls: 'bar' }, h('div', { cls: 'wrap row', }, h('label', { cls: 'check' }, pub, t(d.hidden ? 'isHid' : 'makePub')), beads, saveB)));
}


/* ---------- аватарлар мен тиындар ---------- */
const PAPER = ['#ded7ff', '#c6ecd8', '#ffc6ae', '#ffe490', '#c6ddfb', '#facbd9'], INK = ['#5932c8', '#17614a', '#8b3517', '#6d4c00', '#2a4f94', '#94304f'];
const avaAt = id => AVATARS.findIndex(a => a[0] === id);
const avaImg = id => h('img', { alt: '', draggable: 'false', loading: 'lazy', src: 'assets/avatars/' + id + '.webp' });
const coin = () => h('img', { cls: 'coin', alt: '', src: 'assets/coin.webp', draggable: 'false' });
/** Дөңгелек аватар. Сурет таңдалмаса, аттың бірінші әрпі шығады */
function face(u, cls = '') {
  const i = avaAt(u.avatar), k = i >= 0 ? i % 6 : [...(u.id || '')].reduce((n, c) => n + c.charCodeAt(0), 0) % 6;
  return h('b', { cls: 'face ' + cls + (i >= 0 ? ' pic' : ''), 'aria-hidden': 'true', style: `background:${PAPER[k]};color:${INK[k]}` }, i >= 0 ? avaImg(u.avatar) : [...u.name][0] || '?');
}
async function avatarsPage(show) {
  keepUser((await api('me')).user);
  let pick = 'all';
  const has = a => !a[2] || user.owned.includes(a[0]);
  const kinds = { all: () => true, mine: has, near: a => !has(a) && a[2] <= user.coins };
  const top = h('section', { cls: 'closet print' }), grid = h('div', { cls: 'avas' }), count = h('span', { cls: 'counter', 'aria-live': 'polite' });
  const tabs = h('div', { cls: 'switch words', role: 'group', 'aria-label': t('filterA') }, Object.keys(kinds).map(k => h('button', { type: 'button', 'data-k': k, onclick: () => { pick = k; draw(); } }, t('a_' + k))));
  const done = r => { keepUser(r.user); drawTop(); draw(); };
  async function wear(id, b) {
    b.disabled = true;
    try { done(await api('setAvatar', { id })); toast(t('avaSet'), true); popPaper(top.querySelector('.face')); grid.querySelector(`[data-id="${id}"]`)?.focus({ preventScroll: true }); }
    catch (e) { if (!e.code) console.error(e); toast(errText(e)); b.disabled = false; }
  }
  function offer(a, i) {
    const lack = a[2] - user.coins, err = h('p', { cls: 'err', role: 'alert' });
    const buy = btn([coin(), t('buyFor', a[2])], async () => {
      buy.disabled = true; err.textContent = '';
      try { const r = await api('buyAvatar', { id: a[0] }); d.close(); done(r); toast(t('avaBought', a[1]), true); popPaper(top.querySelector('.face'), true); scrollTo({ top: 0, behavior: calm() ? 'instant' : 'smooth' }); }
      catch (e) { if (!e.code) console.error(e); err.textContent = errText(e); buy.disabled = false; }
    });
    const d = h('dialog', { cls: 'quick offer', 'aria-labelledby': 'avaTitle', onclose: () => d.remove() },
      h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')),
      h('div', { cls: 'ava-art print', style: `--stock:${PAPER[i % 6]}` }, avaImg(a[0])), h('h2', { id: 'avaTitle' }, a[1]),
      h('p', {}, lack > 0 ? t('lack', lack) : t('after', user.coins - a[2])),
      lack > 0 ? link([icon('play', 16), t('earn')], 'catalog') : buy, err);
    document.body.append(d); d.showModal();
  }
  function draw() {
    const now = avaAt(user.avatar);
    top.replaceChildren(face(user, 'huge'), h('div', { cls: 'closet-say' }, h('h1', {}, t('avatars')), h('p', {}, t('coinHow')),
      h('div', { cls: 'row' }, h('span', { cls: 'balance' }, coin(), h('strong', {}, String(user.coins)), t('coinWord')), now >= 0 && btn(t('avaOff'), e => wear('', e.currentTarget), 'line sm'))));
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === pick));
    const got = AVATARS.map((a, i) => [a, i]).filter(([a]) => kinds[pick](a));
    count.textContent = '(' + got.length + ')';
    grid.replaceChildren(...(got.length ? got.map(([a, i]) => {
      const on = user.avatar === a[0], mine = has(a);
      const b = h('button', { type: 'button', cls: 'ava' + (mine ? '' : ' shut') + (on ? ' on' : ''), 'data-id': a[0], 'aria-pressed': mine ? String(on) : null, style: `--stock:${PAPER[i % 6]}`, onclick: () => mine ? !on && wear(a[0], b) : offer(a, i) },
        h('span', { cls: 'ava-art print' }, avaImg(a[0])), h('strong', {}, a[1]),
        h('span', { cls: 'price' }, on ? [icon('tick', 16), t('avaOn')] : mine ? t('avaPick') : [coin(), String(a[2])]));
      return b;
    }) : [h('div', { cls: 'empty' }, h('p', {}, t('noNear')), link(t('earn'), 'catalog'))]));
  }
  draw();
  document.title = t('avatars') + ' | Ойна';
  await show(h('div', { cls: 'wrap page' }, top, h('div', { cls: 'cat-head' }, h('h2', {}, t('avaAll'), count), tabs), grid));
}

/* ---------- басқару панелі ---------- */
const day = x => { const d = new Date(x); return isNaN(d) ? '' : [d.getDate(), d.getMonth() + 1, d.getFullYear()].map(n => String(n).padStart(2, '0')).join('.'); };
/** Біржолғы код терезесі: адам құпиясөзін өзі қояды */
function codeDialog(login, code) {
  const url = location.href.split('#')[0] + '#/recover/' + login;
  const d = h('dialog', { cls: 'quick', 'aria-labelledby': 'codeTitle', onclose: () => d.remove() },
    h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')),
    modeArt('key'), h('h2', { id: 'codeTitle' }, t('codeT')), h('p', {}, t('codeP')),
    h('dl', { cls: 'facts' }, h('dt', {}, t('login')), h('dd', {}, login), h('dt', {}, t('code')), h('dd', { cls: 'idbox' }, code)),
    btn(t('copyInvite'), () => copy(t('invite', url, login, code))), h('p', { cls: 'hint' }, t('codeOnce')));
  document.body.append(d); d.showModal();
}
function addDialog(done) {
  const [n, ni] = field(t('nameOf'), { required: true, minlength: 2, maxlength: 60, autocomplete: 'off' });
  const [l, li] = field(t('login'), { ...loginProps, autocomplete: 'off' }, t('loginHint'));
  const ai = h('input', { type: 'checkbox' }), err = h('p', { cls: 'err', role: 'alert' }), ok = h('button', { cls: 'btn' }, t('addUser'));
  const d = h('dialog', { cls: 'quick', 'aria-labelledby': 'addTitle', onclose: () => d.remove() },
    h('button', { cls: 'close', type: 'button', 'aria-label': t('close'), onclick: () => d.close() }, icon('close')),
    modeArt('user'), h('h2', { id: 'addTitle' }, t('addUser')), h('p', {}, t('addP_')),
    h('form', { onsubmit: async e => {
      e.preventDefault(); err.textContent = ''; ok.disabled = true;
      try { const r = await api('adminAdd', { name: ni.value, login: li.value, ai: ai.checked }); d.close(); codeDialog(r.login, r.code); done(); }
      catch (x) { if (!x.code) console.error(x); err.textContent = errText(x); }
      ok.disabled = false;
    } }, n, l, h('label', { cls: 'check' }, ai, t('aiAllow')), err, ok));
  document.body.append(d); d.showModal(); ni.focus();
}
async function adminPage(show) {
  let data = await api('adminUsers'), pick = 'all';
  const find = h('input', { type: 'search', placeholder: t('findUser'), 'aria-label': t('findUser') });
  const count = h('span', { cls: 'counter', 'aria-live': 'polite' }), list = h('div', { cls: 'people' }), sums = h('div', { cls: 'sums' });
  const kinds = { all: () => true, ai: u => u.ai, noai: u => !u.ai, blocked: u => u.blocked };
  const tabs = h('div', { cls: 'switch words', role: 'group', 'aria-label': t('filterU') }, Object.keys(kinds).map(k =>
    h('button', { type: 'button', 'data-k': k, onclick: () => { pick = k; draw(); } }, t('u_' + k))));
  const sum = (cls, art, n, label, more) => h('div', { cls: 'sum print ' + cls }, h('img', { cls: 'cutout', alt: '', src: 'assets/' + art + '.webp' }), h('strong', {}, String(n)), h('span', {}, label), h('small', {}, more));
  async function set(u, field, value, control) {
    control.disabled = true;
    try {
      await api('adminSet', { id: u.id, field, value }); u[field] = value;
      if (field === 'admin') data = await api('adminUsers');
      toast(t('changedU', u.name)); draw();
      list.querySelector(`[data-id="${u.id}"] .${field === 'ai' ? 'flip' : 'dots'}`)?.focus({ preventScroll: true });
    } catch (e) { if (!e.code) console.error(e); toast(errText(e)); control.disabled = false; if (control.type === 'checkbox') control.checked = !value; }
  }
  function person(u) {
    const me = u.id === user.id, flip = h('input', { type: 'checkbox', role: 'switch', cls: 'flip', checked: u.ai, disabled: u.admin || u.blocked, 'aria-label': t('aiFor', u.name),
      onchange: () => set(u, 'ai', flip.checked, flip) });
    const act = (label, fn, cls = 'line sm') => { const b = btn(label, () => fn(b), cls); return b; };
    /* Қауіпті әрекет екі рет басуды сұрайды */
    const sure = (label, fn, cls) => { let on = 0; return act(label, b => { if (on) return fn(b); on = 1; b.textContent = t('sure'); setTimeout(() => { on = 0; if (!b.disabled) b.textContent = label; }, 4000); }, cls); };
    const acts = h('div', { cls: 'row acts', hidden: true },
      !u.admin && act(t('giveCode'), b => busy(b, async () => { const r = await api('adminCode', { id: u.id }); codeDialog(r.login, r.code); })),
      !u.blocked && sure(t(u.admin ? 'dropAdmin' : 'makeAdmin'), b => set(u, 'admin', !u.admin, b), 'line sm'),
      !u.admin && (u.blocked ? act(t('unblock'), b => set(u, 'blocked', false, b)) : sure(t('block'), b => set(u, 'blocked', true, b), 'bad sm')));
    const dots = h('button', { type: 'button', cls: 'dots', 'aria-expanded': 'false', 'aria-label': t('moreFor', u.name), title: t('more'),
      onclick: () => { acts.hidden = !acts.hidden; dots.setAttribute('aria-expanded', String(!acts.hidden)); } }, icon('dots', 20));
    return h('article', { cls: 'person' + (u.blocked ? ' off' : ''), 'data-id': u.id },
      face(u),
      h('div', { cls: 'whois' }, h('h3', {}, u.name, u.admin && h('span', { cls: 'mark' }, t('isAdmin')), u.blocked && h('span', { cls: 'mark bad' }, t('isBlocked'))),
        h('p', {}, u.login, h('span', {}, u.id))),
      h('dl', { cls: 'nums' }, [[t('nTests'), u.tests], [t('nGames'), u.games], [t('aiUsed'), u.used + ' / ' + data.limit.one], [t('since'), day(u.created)]].map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, String(v))))),
      h('label', { cls: 'ai-cell' }, h('span', {}, t('aiShort')), flip),
      me ? h('span', { cls: 'hint its-me' }, t('itsMe')) : [dots, acts]);
  }
  function draw() {
    const w = find.value.trim().toLowerCase(), all = data.users;
    const got = all.filter(u => kinds[pick](u) && (!w || [u.name, u.login, u.id].join(' ').toLowerCase().includes(w)))
      .sort((a, b) => (b.id === user.id) - (a.id === user.id) || (a.created < b.created ? 1 : -1));
    const week = new Date(Date.now() - 7 * 864e5).toISOString();
    sums.replaceChildren(
      sum('mode-play', 'people', all.length, t('sumUsers'), t('sumNew', all.filter(u => u.created > week).length)),
      sum('mode-pairs', 'robot', all.filter(u => u.ai).length, t('sumAi'), t('sumAiDay', data.total.ai, data.limit.all)),
      sum('mode-race', 'books', data.total.tests, t('sumTests'), t('sumOpen', data.total.open)),
      sum('mode-sky', 'joystick', data.total.games, t('sumGames'), t('sumActive', all.filter(u => u.seen > week).length)));
    for (const b of tabs.children) b.setAttribute('aria-pressed', String(b.dataset.k === pick));
    count.textContent = '(' + got.length + ')';
    list.replaceChildren(...(got.length ? got.map(person) : [h('div', { cls: 'empty' }, icon('search', 36), h('p', {}, t('noUsers')))]));
  }
  find.oninput = draw;
  draw();
  document.title = t('admin') + ' | Ойна';
  await show(h('div', { cls: 'wrap page admin' }, h('div', { cls: 'head' }, h('h1', {}, t('admin')),
    btn([icon('plus'), t('addUser')], () => addDialog(async () => { data = await api('adminUsers'); draw(); }))),
    sums, h('div', { cls: 'cat-head' }, h('h2', {}, t('usersT'), count), h('div', { cls: 'filters' }, h('div', { cls: 'search' }, icon('search', 20), find), tabs)),
    h('p', { cls: 'hint local' }, t('aiAdults')), list));
}

route();
if (token) api('me', {}, true).then(r => {
  const had = user; keepUser(r.user);
  const changed = !had || had.ai !== user.ai || had.admin !== user.admin;
  drawTop(); onUser?.();
  if (changed && ['#/new', '#/admin'].includes(location.hash)) route();
}).catch(e => {
  if (e.code !== 'auth') return;
  // Мерзімі біткен кіру ашық беттерді (соның ішінде эфирді) жаппайды
  signOut();
  if (PRIVATE.includes(location.hash.slice(2).split('/')[0])) { afterLogin = location.hash.slice(2); go('login'); }
});
