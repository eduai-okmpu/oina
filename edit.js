'use strict';
/* Тест редакторы: сұрақтың барлық түрі, ойнату баптаулары, кроссворд сөздері және ЖИ-мен өңдеу */
Object.assign(I18N, {
  edKind: 'Түрі', edCopy: 'Көшірмесін жасау', edUp: 'Жоғары жылжыту', edDown: 'Төмен жылжыту', edMore: 'Сурет, видео, тақырып', edAddQ: 'Сұрақ қосу', edOrderHint: 'Дұрыс ретімен жазыңыз. Ойында араласып шығады.', edMultiHint: 'Дұрыс жауаптардың бәрін белгілеңіз.',
  edTypeHint: 'Әр жолға бір қабылданатын жауап. Бас әріп пен тыныс белгісі ескерілмейді. Мәтінде ___ жазсаңыз, сол жерде бос орын шығады.', edSortHint: 'Әр топтың атын және оған жататын сөздерді (әр жолға біреуден) жазыңыз.', edCrossHint: 'Әр жолға бір сөз: сөз - анықтама. Сұраққа 2-20 сөз.', edPollHint: 'Дұрыс жауап жоқ, ұпай берілмейді. Эфирде сынып пікірі диаграммамен көрінеді.',
  edAnswers: 'Қабылданатын жауаптар', edGroup: '{0}-топ', edItems: 'Сөздері', edAddGroup: 'Топ қосу', edWords: 'Сөздер', edWordsN: '{0} жарамды сөз', edWordsBad: '{0} жол жарамсыз: бір сөз (бос орынсыз), сызықша және анықтама керек',
  edMedia: 'Сурет не YouTube сілтемесі', edMediaP: 'https:// деп басталатын сілтеме. Файл ешқайда көшірілмейді.', edMediaBad: 'Сілтеме жарамсыз: https:// керек', edTag: 'Тақырыбы (банк үшін)', edTagPh: 'Мысалы: Ом заңы', edSimple: 'Оқушыға қарапайым түсіндірме',
  edPlay: 'Ойнату баптаулары', edPlayP: 'Сұрақ көп болса, әр ойыншыға кездейсоқ бөлігі түседі.', plDraw: 'Бір ойында неше сұрақ', plAll: 'Бәрі ({0})', plOrder: 'Сұрақ реті', plMix: 'Араластыру', plFixed: 'Тізім бойынша', plSec: 'Бір сұраққа уақыт', plAnswers: 'Дұрыс жауабы', plEach: 'Әр сұрақтан кейін', plEnd: 'Тек соңында', plOptions: 'Жауап нұсқаларын араластыру', plFresh: 'Алдымен бұрын түспеген сұрақтар', plEven: 'Әр тақырыптан тең мөлшерде алу', plGoal: 'Өту шегі', plNoGoal: 'Шексіз',
  edCross: 'Кроссворд сөздері', edCrossP: 'Бөлек «Кроссворд» ойыны үшін. Бір кроссвордқа 400 сөзге дейін сыяды. Бос қалдырсаңыз, сөздер жұптардан алынады.', edAddOpt: 'Нұсқа қосу', aiFew: 'Бұл тестке {0} рет керек, бүгін {1} қалды', e_ai_same: 'ЖИ бұл сұрақты өзгерте алмады. Нұсқауды нақтылап көріңіз.', e_ai_blank: 'Алдымен сұрақты жазыңыз.',
  aiFix: 'ЖИ-мен өңдеу', aiFixAll: 'Бүкіл тестті ЖИ-мен өңдеу', aiLeft: 'Бүгін {0} рет қалды', aiInf: 'Шексіз', aiNone: 'Бүгінгі шек бітті. Ертең қайта ашылады.', ai_easier: 'Оңайлату', ai_harder: 'Қиындату', ai_reword: 'Басқаша айту', ai_wrong: 'Қате жауаптарды жаңарту', ai_explain: 'Түсіндірме жазу', ai_simple: 'Оқушыға қарапайым түсіндірме', ai_option: 'Осы нұсқаны ауыстыру',
  aiOwn: 'Өз нұсқауыңыз', aiOwnPh: 'Мысалы: сандарын бүтін қыл, өмірден мысал қос', aiDo: 'Орындау', aiOpt: '{0} нұсқасын ЖИ-мен ауыстыру', aiUndo: 'Қайтару', aiSaid: 'Сұрақ жаңарды', aiAll: '{0} / {1} сұрақ өңделді', aiPart: 'Он сұрақ бір рет болып есептеледі', edWordAi: 'ЖИ-мен 20 сөз қосу', edOpenAll: 'Бәрін ашу', edShutAll: 'Бәрін жинау', edOpenQ: '{0}-сұрақты ашу не жинау', edEmptyQ: 'Сұрақ әлі жазылмаған', edNoTitle: 'Ойынға атау беріңіз', edPairsN: '{0} жұп', edAuto: 'Сұрақтардан өзі құралады', edPlayAll: 'Барлық {0} сұрақ', edPlayN: '{1} сұрақтың {0}-і түседі', edBad: 'толық емес', edDoubt: 'тексеріңіз', copiedFrom: 'Негізі: {0}', bankN: 'Банкте {0} сұрақ, бір ойында {1}'
});
const parseWords = text => { const out = [], bad = []; for (const line of String(text).split('\n').map(x => x.trim()).filter(Boolean)) { const m = line.match(/^([\p{L}\-–‑'’]{2,24})\s*(?:\t|;|:|\s[-–—]\s|[–—])\s*(.+)$/u); m && crossWords([{ w: m[1], c: m[2] }]).length ? out.push({ w: m[1], c: m[2].slice(0, 200) }) : bad.push(line); } return { out, bad }; };
const wordLines = list => (list || []).map(x => x.w + ' - ' + x.c).join('\n');
const LONG = 60, SHUT = 8;   // LONG: шеңберлер саны, SHUT: бұдан көп болса, сұрақтар жиналып тұрады

/* ---------- ЖИ шегі ---------- */
const proLeft = () => user?.pro ? user.pro.max === 'inf' ? Infinity : Math.max(0, user.pro.max - user.pro.used) : 0;
const proNote = () => { const n = proLeft(); return h('span', { cls: 'pro-left' + (n ? '' : ' none') }, icon('spark', 15), n === Infinity ? t('aiInf') : n ? t('aiLeft', n) : t('aiNone')); };
/** Бір сұраныс. Күту кезінде серверден нақты қадамдар оқылады */
async function aiEdit(data, on) {
  const job = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
  const stop = follow(job, e => on?.({ got: t('gGot'), ask: t('gAsk', aiName(e.model)).replace('сұрақ жазып', 'өңдеп'), busy: t('gBusy', aiName(e.model)), rest: t('gRest'), read: t('gRead') }[e.s]));
  try { const r = await api('aiEdit', { ...data, job }); change(() => { user.pro = r.pro; }); document.querySelectorAll('.pro-left').forEach(e => e.replaceWith(proNote())); return r; } finally { stop(); }
}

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
  x.questions = x.questions.map(q => tidyQuestion(q, x.lang)); x.words ||= []; x.play = { ...PLAY, ...(x.play || {}) };
  let later; const touch = () => { d.dirty = true; clearTimeout(later); later = setTimeout(tick, 150); };
  const bind = (o, k, el) => { el.value = o[k] ?? ''; el.addEventListener('input', () => { o[k] = el.value; touch(); }); return el; };
  const ln = h('select', {}, [['kk', 'Қазақша'], ['en', 'English']].map(([v, l]) => h('option', { value: v }, l)));
  const qs = h('div'), ps = h('div'), count = h('span', { cls: 'hint' });
  const els = new Map();   // сұрақ → оның панелі
  // Тест тілі ауысса, «Дұрыс/Бұрыс» сөздері де ауысады
  ln.addEventListener('change', () => { for (const q of x.questions) if (isTf(q)) { q.options = [...TF[x.lang]]; redo(q); } });
  const beads = h('div', { cls: 'pits beads', role: 'group', 'aria-label': t('questions') });
  const fold = (q, shut) => { const e = els.get(q); if (!e) return; if (shut) e.brief(); e.classList.toggle('shut', shut); e.toggle.setAttribute('aria-expanded', String(!shut)); };
  const reach = e => scrollTo({ top: scrollY + e.getBoundingClientRect().top - Math.max(24, (innerHeight - 90 - Math.min(e.offsetHeight, innerHeight * .7)) / 2), behavior: calm() ? 'auto' : 'smooth' });
  const jump = i => { const q = x.questions[i], e = els.get(q); fold(q, false); reach(e); e.querySelector('textarea,input')?.focus({ preventScroll: true }); };
  /** Экран ортасындағы сұрақтың шеңбері үлкейіп тұрады */
  let here = null;
  const mark = i => { if (here === beads.children[i]) return; here?.removeAttribute('aria-current'); here = beads.children[i]; if (!here) return; here.setAttribute('aria-current', 'true'); if (beads.scrollWidth > beads.clientWidth) beads.scrollTo({ left: here.offsetLeft - beads.clientWidth / 2 + 16, behavior: calm() ? 'auto' : 'smooth' }); };
  const eye = new IntersectionObserver(list => { const e = list.filter(z => z.isIntersecting).at(-1); if (e) mark([...qs.children].indexOf(e.target)); }, { rootMargin: '-38% 0px -58% 0px' });
  const tick = () => {
    count.textContent = ' ' + x.questions.length;
    const few = x.questions.length <= LONG; beads.hidden = !few;
    if (few) { while (beads.children.length > x.questions.length) beads.lastChild.remove(); x.questions.forEach((q, i) => {
      const b = beads.children[i] || beads.appendChild(h('button', { type: 'button', cls: 'pit', onclick: () => jump(i) }, h('span', {}, String(i + 1))));
      const state = q.doubt ? t('edDoubt') : sound_(q) ? '' : t('edBad'), name = t('qN', i + 1) + (state ? ', ' + state : '');
      b.setAttribute('aria-label', name); b.title = name + (q.text ? '\n' + q.text.slice(0, 90) : ''); b.style.cssText = `--c:${BALLS[i % 4]};--k:${DARK[i % 4]}`; b.classList.toggle('full', sound_(q)); b.classList.toggle('odd', !!q.doubt);
    }); }
    all_.hidden = x.questions.length < 3; pairsN.textContent = x.pairs.length ? t('edPairsN', x.pairs.length) : t('edAuto'); wordsN.textContent = x.words.length ? t('edWordsN', crossWords(x.words).length) : t('edAuto');
    playPanel.draw();
  };
  const renum = () => { x.questions.forEach((q, i) => { const e = els.get(q); e.num.textContent = String(i + 1); e.style.setProperty('--c', BALLS[i % 4]); e.toggle.setAttribute('aria-label', t('edOpenQ', i + 1)); if (e.classList.contains('shut')) e.brief(); }); tick(); };
  const pairsN = h('small', {}), wordsN = h('small', {});
  const all_ = btn(t('edShutAll'), () => { const shut = x.questions.some(q => !els.get(q).classList.contains('shut')); x.questions.forEach(q => fold(q, shut)); allSay(); }, 'line sm');
  const allSay = () => { all_.textContent = t(x.questions.some(q => !els.get(q)?.classList.contains('shut')) ? 'edShutAll' : 'edOpenAll'); };
  const redo = q => { const old = els.get(q), e = qEl(q); old.replaceWith(e); renum(); return e; };
  /** Сұрақты басқасымен ауыстырады: түрін өзгерткенде және ЖИ жауабы келгенде */
  const swapQ = (q, z) => { const i = x.questions.indexOf(q), old = els.get(q); x.questions[i] = z; els.delete(q); const e = qEl(z); if (old.classList.contains('shut')) e.classList.add('shut'); old.replaceWith(e); touch(); renum(); return e; };
  const insert = (list, at = x.questions.length) => { x.questions.splice(at, 0, ...list); const made = list.map(qEl), next = qs.children[at]; next ? next.before(...made) : qs.append(...made); renum(); touch(); return made; };
  const shift = (q, by) => { const i = x.questions.indexOf(q), j = i + by; if (j < 0 || j >= x.questions.length) return; x.questions.splice(i, 1); x.questions.splice(j, 0, q); const e = els.get(q); by < 0 ? qs.children[j].before(e) : qs.children[j].after(e); renum(); touch(); e.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); };

  /* --- сұрақ түрлерінің формасы --- */
  function fields(q, look, group, ask) {
    const kind = kindOf(q), line = (o, i, mark) => h('div', { cls: 'opt', style: `--c:${BALLS[i % 4]}` }, h('b', { 'aria-hidden': 'true' }, kind === 'order' ? String(i + 1) : LETTERS[i] || String(i + 1)), mark,
      bind(q.options, i, h('input', { 'aria-label': t('opt', i + 1), placeholder: t('opt', i + 1), maxlength: 300, oninput: () => look() })), ask && kind !== 'poll' && kind !== 'order' && h('button', { type: 'button', cls: 'mini ai-mini', title: t('aiOpt', LETTERS[i]), 'aria-label': t('aiOpt', LETTERS[i]), onclick: () => ask(i) }, icon('spark', 17)));
    const add = max => q.options.length < max && btn([icon('plus', 16), t('edAddOpt')], () => { q.options.push(''); redo(q); touch(); }, 'line sm');
    if (kind === 'tf') return h('div', { cls: 'opts tf', role: 'group', 'aria-label': t('tfHint') }, q.options.map((o, i) => h('label', { cls: 'check' }, h('input', { type: 'radio', name: group, checked: q.correct === i, onchange: () => { q.correct = i; touch(); } }), icon(i ? 'close' : 'tick', 20), h('span', { cls: 'tf-word' }, o))));
    if (kind === 'mc') { while (q.options.length < 4) q.options.push(''); return [h('div', { cls: 'opts' }, q.options.map((o, i) => line(o, i, h('input', { type: 'radio', name: group, checked: q.correct === i, 'aria-label': t('rightOne', i + 1), onchange: () => { q.correct = i; touch(); } })))), add(6)]; }
    if (kind === 'multi') { while (q.options.length < 4) q.options.push(''); return [h('p', { cls: 'hint' }, t('edMultiHint')), h('div', { cls: 'opts' }, q.options.map((o, i) => line(o, i, h('input', { type: 'checkbox', checked: q.correct.includes(i), 'aria-label': t('rightOne', i + 1), onchange: e => { q.correct = e.target.checked ? [...q.correct, i].sort((a, b) => a - b) : q.correct.filter(k => k !== i); touch(); } })))), add(8)]; }
    if (kind === 'order' || kind === 'poll') { while (q.options.length < (kind === 'order' ? 3 : 2)) q.options.push(''); return [h('p', { cls: 'hint' }, t(kind === 'order' ? 'edOrderHint' : 'edPollHint')), h('div', { cls: 'opts' + (kind === 'order' ? ' one' : '') }, q.options.map((o, i) => line(o, i))), add(8)]; }
    if (kind === 'type') { const a = h('textarea', { rows: 2, 'aria-label': t('edAnswers'), oninput: () => { q.answers = a.value.split('\n').map(s => s.trim().slice(0, 40)).filter(Boolean).slice(0, 10); touch(); } }); a.value = filled(q.answers).join('\n'); return h('label', {}, t('edAnswers'), h('span', { cls: 'hint' }, t('edTypeHint')), a); }
    if (kind === 'sort') { while (q.groups.length < 2) q.groups.push({ name: '', items: [] }); return [h('p', { cls: 'hint' }, t('edSortHint')), h('div', { cls: 'groups' }, q.groups.map((g, i) => { const a = h('textarea', { rows: 4, placeholder: t('edItems'), 'aria-label': t('edItems') + ' ' + (i + 1), oninput: () => { g.items = a.value.split('\n').map(s => s.trim().slice(0, 80)).filter(Boolean).slice(0, 8); touch(); } }); a.value = filled(g.items).join('\n'); return h('div', { cls: 'group' }, bind(g, 'name', h('input', { maxlength: 60, placeholder: t('edGroup', i + 1), 'aria-label': t('edGroup', i + 1) })), a, q.groups.length > 2 && btn(t('del'), () => { q.groups.splice(i, 1); redo(q); touch(); }, 'bad sm')); })), q.groups.length < 4 && btn([icon('plus', 16), t('edAddGroup')], () => { q.groups.push({ name: '', items: [] }); redo(q); touch(); }, 'line sm')]; }
    return wordsField(() => q.words, v => { q.words = v.slice(0, 20); touch(); }, t('edCrossHint'));
  }
  function wordsField(get, put_, hint, rows = 5) {
    const note = h('span', { cls: 'hint', role: 'status' }), a = h('textarea', { rows, 'aria-label': t('edWords'), placeholder: 'вольтметр - кернеуді өлшейтін құрал', oninput: () => { const { out, bad } = parseWords(a.value); put_(out); say(out, bad); } });
    const say = (out, bad) => { note.replaceChildren(t('edWordsN', crossWords(out).length), bad.length ? h('span', { cls: 'err' }, '. ' + t('edWordsBad', bad.length)) : ''); };
    a.value = wordLines(get()); say(get(), []);
    const el = h('label', {}, t('edWords'), h('span', { cls: 'hint' }, hint), a, note); el.refill = () => { a.value = wordLines(get()); say(get(), []); };
    return el;
  }

  /* --- ЖИ құралы --- */
  function tool(q, target, el) {
    const kind = kindOf(q), own = h('input', { maxlength: 300, placeholder: t('aiOwnPh'), 'aria-label': t('aiOwn'), onkeydown: e => { if (e.key === 'Enter') { e.preventDefault(); run('own'); } } }), say = h('span', { cls: 'ai-say', role: 'status' });
    const list = target >= 0 ? ['option'] : ['easier', 'harder', 'reword', ...(kind === 'mc' || kind === 'multi' ? ['wrong'] : []), 'explain', 'simple'];
    const run = async what => {
      if (what === 'own' && own.value.trim().length < 3) return own.focus();
      if (!proLeft()) return toast(t('aiNone'));
      if (isBlank(q)) return toast(t('e_ai_blank'));
      const before = structuredClone(q); el.classList.add('working'); el.inert = true; const at = view;
      try {
        const r = await aiEdit({ what, prompt: own.value.trim(), target, lang: x.lang, subject: x.subject, grade: x.grade, list: [q] }, s => { if (s) say.textContent = s; });
        const z = r.list[0] && tidyQuestion({ ...r.list[0], media: q.media, tag: q.tag }, x.lang);
        if (at !== view) { if (z) x.questions[x.questions.indexOf(q)] = z; return; }
        if (!z || !sound_(z)) throw fail('ai_same');
        const e = swapQ(q, z); e.classList.add('fresh');
        e.querySelector('.qh').after(h('p', { cls: 'undo' }, icon('tick', 18), h('span', {}, t('aiSaid')), proNote(), btn([icon('undo', 16), t('aiUndo')], () => swapQ(z, before), 'line sm')));
      } catch (e) { if (!e.code) console.error(e); toast(errText(e)); }
      finally { el.classList.remove('working'); el.inert = false; say.textContent = ''; }
    };
    return h('div', { cls: 'ai-tool' }, h('div', { cls: 'ai-head' }, h('img', { src: 'assets/robot.webp', alt: '', draggable: 'false' }), h('strong', {}, target >= 0 ? t('aiOpt', LETTERS[target]) : t('aiFix')), proNote(), say), h('div', { cls: 'picks-row' }, list.map(k => btn(t('ai_' + k), () => run(k), 'line sm'))), h('div', { cls: 'ai-own' }, own, btn(t('aiDo'), () => run('own'), 'sm')));
  }

  function qEl(q) {
    const kind = kindOf(q), group = 'q' + Math.random().toString(36).slice(2), prev = h('div', { cls: 'preview', hidden: true }), num = h('b', { cls: 'ball' }), gist = h('span', { cls: 'gist' });
    const toggle = h('button', { type: 'button', cls: 'q-open', 'aria-expanded': 'true', onclick: () => { fold(q, !el.classList.contains('shut')); allSay(); } }, num, gist, h('i', { cls: 'chev' }));
    /** Жиналған түрі: сұрақ пен дұрыс жауабы */
    const brief = () => { const right = isPick(kind) && kind !== 'poll' ? q.options[q.correct] : kind === 'multi' ? q.correct.map(i => q.options[i]).filter(Boolean).join(', ') : kind === 'type' ? filled(q.answers).join(' / ') : kind === 'order' ? filled(q.options).join(', ') : kind === 'sort' ? q.groups.map(g => g.name).filter(Boolean).join(' / ') : kind === 'cross' ? t('edWordsN', crossWords(q.words || []).length) : ''; gist.replaceChildren(h('strong', {}, q.text.trim() ? gapText(q.text) : t('edEmptyQ')), ...(sound_(q) ? right ? [h('small', {}, icon('tick', 15), rich(right))] : [] : [h('small', { cls: 'err' }, t('edBad'))])); };
    const look = () => {
      const any = [q.text, ...(q.options || []), q.explanation].some(z => /\$[^$]+\$/.test(z || ''));
      prev.hidden = !any;
      if (any) prev.replaceChildren(h('p', {}, gapText(q.text)), ...(q.options || []).filter(Boolean).map(o => h('p', {}, rich(o))), q.explanation ? h('p', { cls: 'hint' }, rich(q.explanation)) : '');
    };
    const area = (k, ph, max = 1000) => h('label', {}, ph, bind(q, k, h('textarea', { oninput: () => look(), maxlength: max, rows: k === 'text' ? 2 : 2 })));
    const doubt = q.doubt && h('p', { cls: 'doubt' }, icon('search', 20), h('span', {}, t('doubt')), btn(t('doubtOk'), () => { delete q.doubt; doubt.remove(); el.classList.remove('unsure'); }, 'line sm'));
    const pick = h('select', { cls: 'kind-pick', 'aria-label': t('edKind'), onchange: () => { swapQ(q, convert(q, pick.value, x.lang)).querySelector('select').focus(); } }, KINDS.map(k => h('option', { value: k, selected: k === kind }, t('kind_' + k))));
    const mini = (glyph, label, fn, cls = '') => h('button', { type: 'button', cls: 'mini ' + cls, title: t(label), 'aria-label': t(label), onclick: fn }, icon(glyph, 18));
    const toolBox = h('div'); let opened = null;
    const ask = user.pro && (target => { if (opened === target) { opened = null; toolBox.replaceChildren(); return; } opened = target; toolBox.replaceChildren(tool(q, target, el)); toolBox.querySelector('button')?.focus({ preventScroll: true }); toolBox.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' }); });
    const pic = h('div', { cls: 'ed-media' }), url = h('input', { type: 'url', maxlength: 600, placeholder: 'https://', value: q.media ? q.media.t === 'yt' ? 'https://youtu.be/' + q.media.u + (q.media.from ? '?t=' + q.media.from : '') : q.media.u : '', onchange: () => { const m = url.value.trim() ? mediaFrom(url.value) : null; if (url.value.trim() && !m) { pic.replaceChildren(h('p', { cls: 'err' }, t('edMediaBad'))); return; } if (m) q.media = m; else delete q.media; touch(); pic.replaceChildren(...[mediaEl(q.media)].filter(Boolean)); } });
    const extra = h('details', { cls: 'fold', open: !!q.media, ontoggle: () => { if (extra.open && q.media && !pic.firstChild) pic.append(mediaEl(q.media)); } }, h('summary', {}, icon('media', 20), t('edMore'), q.tag && h('small', {}, q.tag)), h('label', {}, t('edMedia'), h('span', { cls: 'hint' }, t('edMediaP')), url), pic,
      h('label', {}, t('edTag'), bind(q, 'tag', h('input', { maxlength: 40, placeholder: t('edTagPh'), list: 'tags' }))), area('simple', t('edSimple')));
    const el = h('section', { cls: 'panel q' + (q.doubt ? ' unsure' : '') }, h('div', { cls: 'qh' }, toggle, pick, h('div', { cls: 'q-acts' }, ask && btn([icon('spark', 17), t('aiFix')], () => ask(-1), 'line sm ai-open'), mini('up', 'edUp', () => shift(q, -1)), mini('down', 'edDown', () => shift(q, 1)), mini('copy', 'edCopy', () => insert([structuredClone(q)], x.questions.indexOf(q) + 1)[0].scrollIntoView({ block: 'center' })), btn(t('del'), () => { x.questions.splice(x.questions.indexOf(q), 1); els.delete(q); el.remove(); touch(); renum(); }, 'bad sm'))), doubt, toolBox,
      area('text', t('qText')), fields(q, look, group, ask), kind !== 'poll' && area('explanation', t('expl')), extra, prev);
    el.num = num; el.toggle = toggle; el.brief = brief; els.set(q, el); look(); eye.observe(el);
    return el;
  }
  function pEl(p) {
    const el = h('div', { cls: 'pair' }, bind(p, 'left', h('input', { placeholder: t('left'), 'aria-label': t('left'), maxlength: 300 })), bind(p, 'right', h('input', { placeholder: t('right'), 'aria-label': t('right'), maxlength: 300 })), btn(t('del'), () => { x.pairs.splice(x.pairs.indexOf(p), 1); el.remove(); touch(); }, 'bad sm'));
    return el;
  }

  /* --- ойнату баптаулары --- */
  const playPanel = (() => {
    const P = x.play, set = (k, v) => { P[k] = v; touch(); }, sel = (k, list, num = true) => { const e = h('select', { onchange: () => set(k, num ? Number(e.value) : e.value) }, list.map(([v, l]) => h('option', { value: String(v), selected: v === P[k] }, l))); return e; };
    const own = h('input', { type: 'number', min: 0, max: 300, inputmode: 'numeric', value: P.draw || '', placeholder: '', oninput: () => { set('draw', Math.max(0, Math.min(300, Math.floor(Number(own.value)) || 0))); } });
    const box = (k, label) => { const [row, i] = flip(t(label), P[k]); i.onchange = () => set(k, i.checked); return row; };
    const el = h('details', { cls: 'panel play-set', open: x.questions.length > 30 || P.draw > 0 }, h('summary', {}, h('img', { src: 'assets/quiz.webp', alt: '', draggable: 'false' }), h('span', {}, h('strong', {}, t('edPlay')), h('small', {})), h('i', { cls: 'chev' })), h('p', { cls: 'hint' }, t('edPlayP')),
      h('div', { cls: 'three' }, h('label', {}, t('plDraw'), own), h('label', {}, t('plSec'), sel('sec', SECS.filter(v => v !== 40).map(v => [v, v ? t('sec', v) : t('noTime')]))), h('label', {}, t('plOrder'), sel('order', [['mix', t('plMix')], ['fixed', t('plFixed')]], false)), h('label', {}, t('plAnswers'), sel('answers', [['each', t('plEach')], ['end', t('plEnd')]], false)), h('label', {}, t('plGoal'), sel('goal', [[0, t('plNoGoal')], ...[50, 60, 70, 80, 90, 100].map(v => [v, v + '%'])]))),
      box('options', 'plOptions'), box('fresh', 'plFresh'), box('even', 'plEven'));
    return { el, draw() { own.placeholder = t('plAll', x.questions.length); el.querySelector('summary small').textContent = [P.draw > 0 && P.draw < x.questions.length ? t('edPlayN', P.draw, x.questions.length) : t('edPlayAll', x.questions.length), P.sec ? t('sec', P.sec) : t('noTime'), t(P.order === 'fixed' ? 'plFixed' : 'plMix')].join(', '); } };
  })();

  const more = user.ai && aiMore(x, made => {
    for (const q of [...x.questions]) if (isBlank(q)) { els.get(q).remove(); els.delete(q); x.questions.splice(x.questions.indexOf(q), 1); }
    const e = insert(made.map(q => tidyQuestion(q, x.lang)));
    toast(t('aiAdded', made.length)); e[0]?.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
  });
  /** #33: бүкіл тест. Он сұрақтан жіберіледі, әр бөлігі дайын болғанда бірден көрінеді */
  const whole = user.pro && (() => {
    const own = h('input', { maxlength: 300, placeholder: t('aiOwnPh'), 'aria-label': t('aiOwn') }), say = h('span', { cls: 'ai-say', role: 'status' }), left = h('span', {}); let stop = false;
    const run = async what => {
      if (what === 'own' && own.value.trim().length < 3) return own.focus();
      const all = x.questions.filter(q => !isBlank(q) && kindOf(q) !== 'cross'); if (!all.length) return toast(t('e_empty_test'));
      if (proLeft() < Math.ceil(all.length / 10)) return toast(t(proLeft() ? 'aiFew' : 'aiNone', Math.ceil(all.length / 10), proLeft()));
      const before = structuredClone(x.questions), at = view; el.classList.add('working'); el.querySelectorAll('button,input').forEach(b => { b.disabled = true; }); let done = 0;
      try {
        for (let i = 0; i < all.length && at === view; i += 10) {
          const part = all.slice(i, i + 10), r = await aiEdit({ what, prompt: own.value.trim(), target: -1, lang: x.lang, subject: x.subject, grade: x.grade, list: part }, s => { if (s) say.textContent = s + ' · ' + t('aiAll', done, all.length); });
          part.forEach((q, k) => { const z = r.list[k] && tidyQuestion({ ...r.list[k], media: q.media, tag: q.tag }, x.lang); if (z && sound_(z) && at === view) { swapQ(q, z).classList.add('fresh'); done++; } });
        }
      } catch (e) { if (!e.code) console.error(e); toast(errText(e)); }
      el.classList.remove('working'); el.querySelectorAll('button,input').forEach(b => { b.disabled = false; }); left.replaceChildren(proNote());
      say.textContent = t('aiAll', done, all.length);
      if (done) { undo.hidden = false; undo.onclick = () => { x.questions = before; els.clear(); qs.replaceChildren(...x.questions.map(qEl)); renum(); touch(); undo.hidden = true; say.textContent = ''; }; }
    };
    const undo = btn([icon('undo', 16), t('aiUndo')], null, 'line sm'); undo.hidden = true; left.append(proNote());
    const el = h('section', { cls: 'panel ai-tool whole' }, h('div', { cls: 'ai-head' }, h('img', { src: 'assets/robot.webp', alt: '', draggable: 'false' }), h('strong', {}, t('aiFixAll')), left, say, undo), h('div', { cls: 'picks-row' }, ['easier', 'harder', 'reword', 'explain', 'simple'].map(k => btn(t('ai_' + k), () => run(k), 'line sm'))), h('div', { cls: 'ai-own' }, own, btn(t('aiDo'), () => run('own'), 'sm')), h('p', { cls: 'hint' }, t('aiPart')));
    return el;
  })();
  const words = wordsField(() => x.words, v => { x.words = v.slice(0, 400); touch(); }, t('edCrossP'), 8);
  const wordAi = user.ai && btn([icon('spark', 18), t('edWordAi')], () => { const topic = x.title.trim(); if (topic.length < 3) { toast(t('e_no_topic')); return; } busy(wordAi, async () => { const r = await api('generate', { what: 'words', topic, subject: x.subject, grade: x.grade, lang: x.lang, count: 20, avoid: x.words.map(w => w.w) }); const had = new Set(x.words.map(w => plain(w.w))), fresh = r.words.filter(w => !had.has(plain(w.w))); x.words.push(...fresh); words.refill(); touch(); toast(t('edWordsN', x.words.length)); }, t('gAsk', 'ЖИ')); }, 'line sm');

  const pub = h('input', { type: 'checkbox', role: 'switch', cls: 'flip', checked: d.public, disabled: d.hidden, onchange: () => { d.public = pub.checked; touch(); } });
  const saveB = btn(t('save'), () => {
    const used = x.questions.filter(q => !isBlank(q)), bad = x.questions.findIndex(q => used.includes(q) && !sound_(q));
    if (!x.title.trim()) return toast(t('e_no_title'));
    if (bad >= 0) { fold(x.questions[bad], false); reach(els.get(x.questions[bad])); return toast(t('badQ', bad + 1)); }
    busy(saveB, async () => {
      const r = await api('saveTest', { id: d.id, public: d.public, test: { ...x, questions: used } });
      putTest(r.card, r.test);
      d.dirty = false; draft = null; toast(t('saved')); go('test/' + r.id);
    });
  });
  const adder = h('div', { cls: 'adder' }, h('strong', {}, t('edAddQ')), h('div', { cls: 'picks-row' }, KINDS.map(k => btn([icon({ mc: 'list', tf: 'tick' }[k] || k, 18), t('kind_' + k)], () => { if (x.questions.length >= 1000) return toast(t('e_too_big')); const e = insert([blankOf(k, x.lang)])[0]; e.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' }); e.querySelector('textarea').focus({ preventScroll: true }); }, 'line sm'))));
  qs.append(...x.questions.map(qEl)); ps.append(...x.pairs.map(pEl)); if (x.questions.length > SHUT) x.questions.forEach(q => fold(q, !q.doubt && sound_(q))); renum(); allSay();
  const tags = h('datalist', { id: 'tags' }, [...new Set(x.questions.map(q => q.tag).filter(Boolean))].map(v => h('option', { value: v })));
  // Беттің басы: тесттің мұқабасы. Пән ауысса, суреті мен түсі де ауысады
  const name = bind(x, 'title', h('input', { cls: 'ed-title', maxlength: 120, 'aria-label': t('title'), placeholder: t('edNoTitle') })), subj = bind(x, 'subject', subjectSelect()), face_ = h('div', { cls: 'ed-cover' });
  const paint = () => { const c = cover(x.subject, id || 'new'); face_.replaceChildren(c); top_.className = 'ed-top print ' + [...c.classList].find(z => z.startsWith('paper-')); };
  subj.addEventListener('change', () => { x.subject = subj.value; paint(); });
  const top_ = h('section', {}, h('div', { cls: 'ed-say' }, h('h1', {}, d.id ? t('edit') : t('newT'), x.from && h('span', {}, t('copiedFrom', x.from.author || x.from.id))), name,
    h('div', { cls: 'ed-picks' }, h('label', {}, t('subject'), subj), h('label', {}, t('grade'), bind(x, 'grade', gradeSelect('', 'anyGr'))), h('label', {}, t('testLang'), bind(x, 'lang', ln))),
    h('label', {}, t('descr'), bind(x, 'description', h('input', { maxlength: 500 })))), face_);
  paint();
  const drawer = (art, title, small, open, ...body) => h('details', { cls: 'panel drawer', open }, h('summary', {}, h('img', { src: 'assets/' + art + '.webp', alt: '', draggable: 'false' }), h('span', {}, h('strong', {}, title), small), h('i', { cls: 'chev' })), ...body);
  show(h('div', { cls: 'wrap page editor' }, tags, top_, h('div', { cls: 'ed-tools' }, playPanel.el, whole),
    h('div', { cls: 'ed-head' }, h('h2', {}, t('questions'), count), all_), h('p', { cls: 'hint' }, t('optHint')), qs, adder, more,
    h('div', { cls: 'ed-extra' }, drawer('pairs', t('pairsT'), pairsN, x.pairs.length > 0 && x.questions.length <= SHUT, h('p', { cls: 'hint' }, t('pairsH')), ps, btn([icon('plus', 16), t('addP')], () => { const p = { left: '', right: '' }; x.pairs.push(p); const e = pEl(p); ps.append(e); touch(); e.querySelector('input').focus(); }, 'line sm')),
      drawer('cross', t('edCross'), wordsN, x.questions.length <= SHUT, words, wordAi))),
  h('div', { cls: 'bar' }, h('div', { cls: 'wrap row', }, h('label', { cls: 'check' }, pub, h('span', {}, t(d.hidden ? 'isHid' : 'makePub'))), beads, saveB)));
}
