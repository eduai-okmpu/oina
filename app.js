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

/* ---------- шапка и маршруты ---------- */
function drawTop() {
  const p = location.hash.slice(2).split('/')[0];
  const a = (to, k, glyph) => h('a', { href: '#/' + to, 'aria-current': p === to ? 'page' : null }, icon(glyph,19), t(k));
  const nav = h('nav',{id:'nav'},a('', 'home','home'),a('catalog','catalog','grid'),a('stars','stars','bookmark'),
    user && [a('my','mine','folder'),a('saves','saves','history')]);
  const toggle = h('button',{type:'button', cls:'burger','aria-label':t('menu'),'aria-expanded':'false','aria-controls':'nav',
    onclick:()=>{const open=nav.classList.toggle('open'); toggle.setAttribute('aria-expanded',String(open));toggle.replaceChildren(icon(open?'close':'menu',24));}},icon('menu',24));
  nav.onclick=()=>{if(nav.classList.contains('open')) toggle.click();};
  document.getElementById('top').replaceChildren(h('div', { cls: 'wrap' },
    h('a', { cls: 'logo', href: '#/' }, h('img',{src:'assets/logo.svg?v=9',alt:''}), 'Ойна'), nav,
    h('div', { cls: 'who' }, user ? h('a', { href: '#/account',cls:'btn line sm' },icon('user'),h('span',{},user.name))
      : [link(t('enter'),'login','quiet sm'), link([t('register'),icon('diagonal',16)],'register','sm')],toggle)));
}
document.addEventListener('click',e=>{
  if(!e.composedPath().includes(document.getElementById('top'))) document.querySelector('#top .burger[aria-expanded="true"]')?.click();
});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape') document.querySelector('#top .burger[aria-expanded="true"]')?.click();
});
const PAGES = { '': show=>home(show), catalog: show=>home(show,'catalog'), stars: show=>home(show,'stars'), my, saves: savesPage, login: loginPage, register: registerPage, recover: recoverPage, account, new: newPage, edit: editPage, test: testPage, play: playPage };
const PRIVATE = ['my', 'saves', 'account', 'new', 'edit'];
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
  if (id === view) $app.focus({ preventScroll: true });
}
addEventListener('hashchange', route);
addEventListener('beforeunload', e => { if (draft && draft.dirty) e.preventDefault(); });

/* ---------- дайын ойындар ---------- */
const sample = id => SAMPLES.find(z => z.card.id === id);
const getTest = async id => sample(id) ? structuredClone(sample(id)) : api('getTest', { id });
const getSaves = async () => (await api('saves')).saves.map(z => ({ ...z, card: z.card || (sample(z.test) || {}).card })).filter(z => z.card);

/* ---------- каталог ---------- */
const size = c => t('nQ', c.questions);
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
  const choices = tests.filter(c=>c.questions >= (m==='race'?4:m==='pairs'?2:1));
  const topic = h('select',{},choices.map(c=>h('option',{value:c.id},c.title+(c.grade?' · '+t('gr',c.grade):''))));
  const dialog = h('dialog',{cls:'quick mode-'+m,'aria-labelledby':'modeTitle',onclose:()=>dialog.remove()},
    h('button',{cls:'close',type:'button','aria-label':t('close'),onclick:()=>dialog.close()},icon('close')),
    modeArt(m),h('h2',{id:'modeTitle'},t(m)),h('p',{},t(m+'P')),h('label',{},t('topic'),topic),
    m==='quiz'?settings('quiz'):m==='race'?settings('race'):null,
    btn([icon('play',16),t('start')],()=>{dialog.close();go('play/'+topic.value+'/'+m);}));
  document.body.append(dialog);
  dialog.showModal();
  topic.focus();
}
function settings(mode) {
  const quiz = mode==='quiz';
  const values = quiz ? ['10','20','40','0'] : ['2','3','4'];
  const select = h('select',{onchange:()=>opts[mode]=select.value}, values.map(v=>h('option',{value:v,selected:v===opts[mode]},
    quiz?(v==='0'?t('noTime'):t('sec',v)):v)));
  return h('label',{},t(quiz?'time':'teams'),select);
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
  const own=[1,4,2,6,3,5].map(i=>sample('S-'+i).card);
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
      modeArt(m),h('span',{},h('strong',{},t(m+'Short')),h('small',{},t(m+'Hint'))),h('i',{},icon('arrow',20)))))],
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
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('mine')), link([icon('plus'),t('create')], 'new')),
    tests.length ? h('div', { cls: 'grid' }, tests.map(c => cardEl(c, h('div', { cls: 'tools' }, h('div', { cls: 'full' }, pubTag(c)),
      link(t('edit'), 'edit/' + c.id, 'sm'), pubBtn(c, draw), delBtn(async () => {
        await api('deleteTest', { id: c.id }); tests.splice(tests.indexOf(c), 1); toast(t('deleted')); draw();
      })))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noMine')), link([icon('plus'),t('create')], 'new'))));
  draw();
}

/* ---------- сохранения ---------- */
async function savesPage(show) {
  const saves = await getSaves();
  const draw = () => show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('saves'))),
    saves.length ? saves.map(x => h('div', { cls: 'sv' }, h('div', { cls: 'plank' }, cover(x.card.subject, x.card.id)),
      h('div', {}, h('h3', {}, rich(x.card.title)), h('p', {}, t(x.mode) + ' ', x.state && h('span', { cls: 'tag on' }, t('unfinished'))),
        x.games > 0 && h('p', { cls: 'hint' }, (x.mode === 'race' ? '' : t('best', x.best) + '. ' + t('last', x.last) + '. ') + t('games', x.games))),
      h('div', { cls: 'row' }, x.state ? link(t('cont'), `play/${x.card.id}/${x.mode}/go`, 'sm') : link(t('again'), 'test/' + x.card.id, 'line sm'),
        delBtn(async () => { await api('deleteSave', { test: x.card.id, mode: x.mode }); saves.splice(saves.indexOf(x), 1); toast(t('deleted')); draw(); }))))
      : h('div', { cls: 'empty' }, h('p', {}, t('noSaves')), link(t('toCatalog'), 'catalog'))));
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
      mode('race', n >= 4, t('fewQ', 4), settings('race'))),
    h('div', { cls: 'row foot' }, own && link(t('edit'), 'edit/' + id, 'sm'), card.public === 'yes' && btn(t('copyLink'), () => copy(location.href), 'line sm'),
      !own && btn(t('makeCopy'), () => { draft = { id: '', test, public: false, dirty: true }; go('edit'); }, 'line sm'),
      btn(t('download'), () => saveFile(id + '.json', JSON.stringify(test, null, 2), 'application/json'), 'line sm'), !own && card.owner && rep)));
}

/* ---------- создание ---------- */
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
  const ask = () => ({ topic: ti.value.trim(), subject: sj.value, grade: gr.value, lang: ln.value, count: Number(cn.value) });
  const need = () => { if (ti.value.trim().length < 3) { toast(t('e_no_topic')); ti.focus(); return false; } return true; };
  const answer = h('textarea', {}), row = h('div', { cls: 'pits', hidden: true });
  const progress = (n, all) => { row.hidden = false; if (row.children.length !== all) row.replaceChildren(...Array.from({ length: all }, () => h('i', { cls: 'pit' }))); [...row.children].forEach((e, i) => { e.className = 'pit' + (i < n ? ' full' : i < n + 10 ? ' hop' : ''); e.style.cssText = `--c:${BALLS[i % 4]};--k:${DARK[i % 4]};--i:${i % 10}`; }); };
  const gen = btn(t('generate'), () => need() && busy(gen, async () => { const at = view, z = await generate(ask(), n => { gen.textContent = t('genStep', n, cn.value); progress(n, Number(cn.value)); }); if (at === view) openDraft(z); else { draft = { id: '', test: Object.assign(blank(), z), public: false, dirty: true }; toast(t('genReady')); } }, t('genStep', 0, cn.value)).then(() => { row.hidden = true; }));
  show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('newT'))), h('div', { cls: 'ways' },
    h('section', { cls: 'way ai' }, modeArt('spark'), h('h2', {}, t('byAi')), h('p', {}, t(user.ai ? 'byAiP' : 'aiOff')), tp,
      h('div', { cls: 'two' }, h('label', {}, t('subject'), sj), h('label', {}, t('grade'), gr), h('label', {}, t('testLang'), ln), h('label', {}, t('count'), cn)),
      user.ai ? [row, gen] : [btn(t('copyPrompt'), () => need() && copy(prompt_(ask())), 'line'), h('label', {}, t('pasteAns'), answer),
        btn(t('openAns'), () => { try { openDraft(fromJson(answer.value)); } catch (e) { toast(t('e_bad_test')); } })]),
    h('section', { cls: 'way file' }, modeArt('file'), h('h2', {}, t('fromFile')), h('p', {}, t('fromFileP')), file, h('button', { type: 'button', cls: 'linkish', style: 'text-align:left', onclick: () =>
      saveFile('oina-ulgi.csv', '\ufeff' + ('Сұрақ;Дұрыс жауап;Қате 1;Қате 2;Қате 3;Қате 4;Түсіндірме\r\nКүш қандай бірлікпен өлшенеді?;Ньютон;Джоуль;Ватт;Паскаль;;Бірлік Исаак Ньютонның құрметіне аталған'), 'text/csv') }, t('template')),
      btn(t('choose'), () => file.click())),
    h('section', { cls: 'way hand' }, modeArt('pen'), h('h2', {}, t('byHand')), h('p', {}, t('byHandP')), btn(t('openForm'), () => { if (!draft || draft.id || !draft.dirty) draft = { id: '', test: blank(), public: false }; go('edit'); })))));
}
function prompt_(a) {
  return `Мектеп тестін құрастыр. Тақырып: ${a.topic}. Пән: ${t('s_' + a.subject)}. Сынып: ${a.grade || 'кез келген'}. Тест тілі: ${{ kk: 'қазақ тілі', en: 'ағылшын тілі' }[a.lang]}. Сұрақ саны: ${a.count}. Жұп саны: ${Math.min(12, a.count)}.
Әр сұрақта дәл бір дұрыс жауап және шындыққа ұқсас үш қате жауап болсын. correct өрісі: дұрыс жауаптың нөмірі, санау 0-ден басталады, оны әр сұрақта өзгертіп отыр. Формулаларды $ белгілерінің арасына LaTeX түрінде жаз, бөлшекті \\frac арқылы жаз, JSON ішінде кері қиғаш сызықты екі рет жаз. Жұптар: термин және қысқа анықтама немесе формула, қайталанбасын.
Тек JSON қайтар, түсіндірме жазба, дәл мына үлгімен:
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
    while (q.options.length < 4) q.options.push('');
    const group = 'q' + Math.random().toString(36).slice(2), prev = h('div', { cls: 'preview', hidden: true }), num = h('h3');
    const look = () => {
      const any = [q.text, ...q.options, q.explanation].some(z => /\$[^$]+\$/.test(z));
      prev.hidden = !any;
      if (any) prev.replaceChildren(h('p', {}, rich(q.text)), ...q.options.filter(Boolean).map(o => h('p', {}, rich(o))), q.explanation ? h('p', { cls: 'hint' }, rich(q.explanation)) : '');
    };
    const area = (k, ph) => h('label', {}, ph, bind(q, k, h('textarea', { oninput: () => look(), maxlength: 1000 })));
    const el = h('section', { cls: 'panel q' }, h('div', { cls: 'qh' }, num, btn(t('del'), () => { x.questions.splice(x.questions.indexOf(q), 1); el.remove(); touch(); renum(); }, 'bad sm')),
      area('text', t('qText')), h('div', { cls: 'opts' }, q.options.map((o, i) => h('div', { cls: 'opt', style: `--c:${BALLS[i % 4]}` }, h('b', { 'aria-hidden': 'true' }, LETTERS[i]),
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
    h('div', { style: 'margin-top:16px' }, btn(t('addQ'), () => { if (x.questions.length >= 300) return toast(t('e_too_big')); const q = blankQ(); x.questions.push(q); const e = qEl(q); qs.append(e); renum(); touch(); e.querySelector('textarea').focus(); }, 'line')), user.ai && h('div', { cls: 'aiadd' }, aiT, aiB),
    h('h2', { cls: 'sect' }, t('pairsT')), h('p', { cls: 'hint' }, t('pairsH')), ps,
    h('div', { style: 'margin-top:14px' }, btn(t('addP'), () => { const p = { left: '', right: '' }; x.pairs.push(p); const e = pEl(p); ps.append(e); touch(); e.querySelector('input').focus(); }, 'line'))),
  h('div', { cls: 'bar' }, h('div', { cls: 'wrap row', }, h('label', { cls: 'check' }, pub, t(d.hidden ? 'isHid' : 'makePub')), beads, saveB)));
}

/* ---------- игры ---------- */
async function playPage(show, id, mode, resume) {
  if (!['quiz', 'pairs', 'race'].includes(mode)) return go('test/' + id);
  const [{ card, test }, sv] = await Promise.all([getTest(id), resume && user ? getSaves() : null]);
  let state = sv && (sv.find(x => x.card.id === id && x.mode === mode) || {}).state;
  if (state && state.v !== card.updated) { state = null; toast(t('changed')); }
  const enough = mode === 'pairs' ? pairsOf(test).length >= 2 : test.questions.length >= (mode === 'race' ? 4 : 1);
  if (!enough) return go('test/' + id);
  document.title = test.title + ' | Ойна';
  const box = h('div', { cls: 'play' });
  if (!await show(box)) return;
  const g = {
    card, test, box, state, timers: new Set(), over: false,
    after(ms, fn) { const x = setTimeout(() => { g.timers.delete(x); fn(); }, ms); g.timers.add(x); return x; },
    top(left, st) {
      const b = btn(t(user ? 'saveExit' : 'quit'), () => user ? busy(b, async () => {
        await api('putSave', { test: id, mode, state: { ...st(), v: card.updated } }); toast(t('saved')); go('saves');
      }) : go('test/' + id), 'line sm');
      return h('div', { cls: 'play-top' }, left, b);
    },
    bowl: qazan('qazan'),
    /** Дұрыс жауаптың тастары қазанға ұшады */
    win(from, n) { for (let i = 0; i < n; i++) g.after(i * 130, () => { const k = Math.floor(Math.random() * 4); fly(from, g.bowl.el, k, z => { if (g.bowl.el.isConnected) g.bowl.drop(z, 2, k, (Math.random() - .5) * 90, 220); }); }); },
    async end(score, kids, stones) {
      g.over = true; stopGame && stopGame(); stopGame = null;
      const best = h('p', { cls: 'hint' }, user ? '' : h('a', { href: '#/login', onclick: () => afterLogin = 'test/' + id }, t('guest')));
      const pot = qazan('qazan tall', 15, 90);
      box.replaceChildren(h('div', { cls: 'result' }, kids[0], pot.el, kids.slice(1), best, h('div', { cls: 'row', style: 'justify-content:center' }, btn(t('again'), () => go(`play/${id}/${mode}`)), link(t('otherGame'), 'test/' + id, 'line'))));
      pot.pour(Math.max(3, Math.min(80, stones)), 38);
      const big = box.querySelector('.big');
      if (big && !calm() && score) { const from = performance.now(), up = z => { const u = Math.min(1, (z - from) / 1100); big.textContent = Math.round(score * (1 - (1 - u) ** 3)); if (u < 1 && big.isConnected) requestAnimationFrame(up); }; requestAnimationFrame(up); }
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
/** Сұрақ пен жауаптар. done(дұрыс па, қалған уақыт үлесі, батырма) бір рет шақырылады. foot: астыңғы жолдағы нәрсе */
function askEl(g, q, sec, done, next, last, foot) {
  const order = shuffle(q.options.map((_, i) => i)), roll = h('i', { cls: 'stone' }), fuse = h('div', { cls: 'fuse' }, h('b'), roll), from = performance.now();
  const say = h('div', { cls: 'say', role: 'status' }), slot = h('div', { cls: 'slot' });
  let ended = false;
  const finish = pick => {
    if (ended) return;
    ended = true; cancelAnimationFrame(g.raf);
    const ok = pick === q.correct, left = sec ? Math.max(0, 1 - (performance.now() - from) / 1000 / sec) : 0;
    bs.forEach((b, k) => { b.disabled = true; b.classList.add(order[k] === q.correct ? 'right' : order[k] === pick ? 'wrong' : 'sunk'); });
    done(ok, left, bs[order.indexOf(q.correct)]);
    say.append(h('strong', {}, ok ? t('right_') : [t(pick === null ? 'timeUp' : 'wrong_'), rich(q.options[q.correct])]), q.explanation ? h('p', {}, rich(q.explanation)) : '');
    const n = btn(t(last() ? 'finish' : 'next'), next, 'big'); slot.append(n);
    n.focus({ preventScroll: true }); n.scrollIntoView({ block: 'nearest' });
    g.keys(null);
  };
  const bs = order.map((o, k) => h('button', { cls: 'ans', type: 'button', style: `--c:${(BALLS[k] || ['#cdb8ff', '#a6e58c'][k - 4])};--k:${(DARK[k] || ['#8f74d6', '#62a848'][k - 4])};--i:${k}`, onclick: () => finish(o) }, h('b', {}, LETTERS[k]), rich(q.options[o])));
  g.keys(e => { const k = Number(e.key) - 1; if (k >= 0 && k < bs.length) finish(order[k]); });
  if (sec) {
    const step = () => {
      const l = Math.max(0, 1 - (performance.now() - from) / 1000 / sec), w = fuse.clientWidth - 30;
      fuse.style.setProperty('--l', l); roll.style.transform = `translateX(${l * w}px) rotate(${l * w * 3.8}deg)`; fuse.classList.toggle('low', l < .25);
      if (l <= 0) finish(null); else g.raf = requestAnimationFrame(step);
    };
    g.raf = requestAnimationFrame(step);
  }
  return h('div', { cls: 'stage' }, sec ? fuse : '', h('div', { cls: 'ask' }, h('div', { cls: 'q-text' }, rich(q.text)), say), h('div', { cls: 'answers' }, bs), h('div', { cls: 'foot-row' }, foot || h('span'), slot));
}
function quiz(g) {
  const Q = g.test.questions;
  const st = g.state || { order: shuffle(Q.map((_, i) => i)), i: 0, score: 0, bad: [], sec: Number(opts.quiz) };
  const end = () => g.end(st.score, [h('h1', {}, t('resT')), h('div', { cls: 'big' }, String(st.score)), h('p', {}, t('correctN', Q.length - st.bad.length, Q.length)),
    st.bad.length > 0 && h('div', { cls: 'review' }, h('h2', {}, t('review')), st.bad.map(i => h('div', {}, h('p', {}, rich(Q[i].text)), h('p', {}, h('strong', {}, rich(Q[i].options[Q[i].correct]))), Q[i].explanation && h('p', { cls: 'hint' }, rich(Q[i].explanation)))))], st.score / 250);
  const draw = () => {
    if (st.i >= Q.length) return end();
    const no = st.i, sc = h('span', { cls: 'score' }, t('points', st.score));
    g.box.replaceChildren(g.top([h('span', {}, t('question', no + 1, Q.length)), sc], () => st), askEl(g, Q[st.order[no]], st.sec, (ok, left, el) => {
      const add = st.sec ? 500 + Math.round(500 * left) : 1000;
      if (ok) { st.score += add; g.win(el, Math.round(add / 250)); sc.classList.add('up'); } else st.bad.push(st.order[no]);
      st.i++; sc.textContent = t('points', st.score);
    }, draw, () => st.i >= Q.length, g.bowl.el));
  };
  g.bowl.pour(Math.min(60, Math.round(st.score / 250)), 30);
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
    if (st.r >= rounds.length) return g.end(score(), [h('h1', {}, t('resT')), h('div', { cls: 'big' }, String(score())), h('p', {}, t('mistakes', st.bad))], score() / 25);
    const ids = rounds[st.r], err = h('span', { cls: 'score' }, t('mistakes', st.bad)), from = st.bad;
    let sel = null, left = ids.length;
    const mk = (i, side) => { const b = h('button', { cls: 'pc ' + side, type: 'button', 'aria-pressed': 'false', onclick: () => tap(b) }, rich(P[i][side])); b.p = i; b.side = side; return b; };
    const tap = b => {
      if (b.classList.contains('ok')) return;
      if (!sel || sel.side === b.side) { sel && sel.setAttribute('aria-pressed', 'false'); sel = sel === b ? null : b; sel && b.setAttribute('aria-pressed', 'true'); return; }
      const a = sel; sel = null; a.setAttribute('aria-pressed', 'false');
      // Сравниваем текст: у двух терминов может быть одинаковый ответ
      const l = a.side === 'left' ? a : b, r = a.side === 'left' ? b : a;
      if (P[l.p].right === P[r.p].right) { [a, b].forEach(z => { z.classList.add('ok'); z.disabled = true; }); g.win(r.side === 'right' ? r : a, 2); if (!--left) g.after(1000, () => { st.r++; draw(); }); }
      else { st.bad++; err.textContent = t('mistakes', st.bad); [a, b].forEach(z => z.classList.add('no')); g.after(550, () => [a, b].forEach(z => z.classList.remove('no'))); }
    };
    const L = shuffle(ids), RR = shuffle(ids);
    // При сохранении посреди раунда он начнётся заново, поэтому и ошибки берём на его начало
    g.box.replaceChildren(g.top([h('span', {}, t('round', st.r + 1, rounds.length)), err], () => left ? { ...st, bad: from } : { ...st, r: st.r + 1 }),
      h('div', { cls: 'pair-board' }, L.flatMap((i, k) => [mk(i, 'left'), mk(RR[k], 'right')])), h('div', { cls: 'foot-row' }, g.bowl.el));
  };
  draw();
}
function race(g) {
  const Q = g.test.questions;
  const n = Math.min(Number(opts.race), Math.floor(Q.length / 2));
  const st = g.state || { order: shuffle(Q.map((_, i) => i)), i: 0, pos: Array(n).fill(0), goal: Math.max(2, Math.min(10, Math.ceil(Q.length / n * .7))) };
  const N = st.pos.length, total = Q.length - Q.length % N; // у всех команд поровну ходов
  const names = st.pos.map((_, i) => t('team', i + 1));
  const over = () => st.i >= total || (st.i % N === 0 && Math.max(...st.pos) >= st.goal);
  const at = i => Math.min(1, st.pos[i] / st.goal);
  const place = (e, i, spin) => { e.style.left = `calc(${at(i) * 100}% - ${at(i) * 40}px)`; e.style.transform = `rotate(${spin ? 720 * at(i) : 720 * at(i)}deg)`; };
  const lanes = now => h('div', { cls: 'lanes' }, names.map((nm, i) => { const b = h('i', { cls: 'stone' }); place(b, i);
    return h('div', { cls: 'lane' + (i === now ? ' now' : ''), style: `--c:${BALLS[i]};--k:${DARK[i]}` }, h('strong', {}, nm), h('div', { cls: 'track' }, Array.from({ length: st.goal + 1 }, () => h('span')), b)); }));
  const draw = () => {
    if (over()) {
      const m = Math.max(...st.pos), w = names.filter((_, i) => st.pos[i] === m);
      return g.end(m, [h('h1', {}, t(w.length > 1 ? 'draw' : 'win', w.join(', '))), lanes(-1)], st.pos.reduce((a, b) => a + b, 0) * 5);
    }
    const team = st.i % N; let track = lanes(team);
    g.box.replaceChildren(g.top(h('span', { cls: 'score' }, t('turn', names[team])), () => st), track, askEl(g, Q[st.order[st.i]], 0, ok => {
      if (ok) st.pos[team] = Math.min(st.goal, st.pos[team] + 1);
      st.i++;
      place(track.querySelectorAll('i')[team], team);
    }, draw, over));
  };
  draw();
}

route();
if (token) api('me').then(r => { user = r.user; let keep = false; try { keep = !!localStorage.getItem('oina_token'); } catch {} store.set('oina_user', JSON.stringify(user), keep); drawTop(); }).catch(() => {});
