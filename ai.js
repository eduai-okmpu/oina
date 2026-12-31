'use strict';
/* ЖИ арқылы тест құру: баптаулар және барысын көрсететін сахна.
   Сахнадағы әр қадам серверден келген нақты хабарға сүйенеді (genState), уақытпен ойдан жүрмейді. */
Object.assign(I18N, {
  gLevel: 'Қиындығы', gLevel_easy: 'Жеңіл', gLevel_medium: 'Орташа', gLevel_hard: 'Қиын', gLevel_mix: 'Жеңілден қиынға',
  gFocus: 'Сұрақтар неге арналсын', gFocus_theory: 'Ұғым мен заң', gFocus_tasks: 'Есептер', gFocus_formulas: 'Формула мен бірлік', gFocus_life: 'Өмірден мысал', gFocus_errors: 'Жиі кететін қателер', gFocus_facts: 'Дерек пен дата',
  gFocusHint: 'Таңдамасаңыз, ЖИ өзі араластырады', gTopicPh: 'Мысалы: Ом заңы, тізбек бөлігі үшін',
  gSource: 'Өз мәтініңіз бойынша құру', gSourceP: 'Оқулықтан немесе конспектіден үзінді қойыңыз. Сұрақтар тек осы мәтінге сүйенеді.', gSourceN: '{0} / 8000 таңба',
  gMore: 'Қосымша баптау', gOptions: 'Жауап саны', gExplain: 'Түсіндірме', gExplain_none: 'Жоқ', gExplain_short: 'Қысқа', gExplain_full: 'Толық шешуі',
  gPairs: '«Жұбын тап» ойынына жұптар қосу', gCheck: 'Жауаптарды екінші модель қайта шешіп шықсын', gCheckP: 'Сәл ұзағырақ, бірақ қате белгіленген жауапты байқауға көмектеседі',
  gWish: 'Қосымша тілек', gWishPh: 'Мысалы: сандар ауызша есептеуге оңай болсын', gKind: 'Сұрақ түрі', gKindHint: 'Бірнешеуін таңдауға болады', gSkip: '{0} сұрақты (сөзін жазу, ретке қою, топтау) өзіңіз қараңыз', gCount: 'Сұрақ саны',
  gYou: 'Сіз', gServer: 'Сервер', gWriter: 'ЖИ жазады', gChecker: 'Қайта тексеру',
  gSend: 'Сұраныс серверге кетті', gSendP: 'Сервердің жауабын күтіп тұрмыз',
  gGot: 'Сервер қабылдады', gGotP: 'Бүгін тағы {0} сұраныс жіберуге болады',
  gAsk: '{0} сұрақ жазып жатыр', gAskP: '{0} сұрақ. Тақырып: {1}',
  gBusy: '{0} қазір бос емес', gBusyP: 'Басқа модельге ауысамыз', gRest: 'Модельдердің бәрі бос емес', gRestP: 'Бірнеше секунд күтіп, қайта сұраймыз',
  gBroken: '{0} жауабын оқу мүмкін болмады', gBrokenP: 'Қайта сұраймыз', gRead: 'Жауап келді', gReadP: 'Сұрақтарды тексеріп, реттеп жатырмыз',
  gFound: '{0} сұрақ жазылды', gCheckS: '{0} сұрақтарды қайта шешіп жатыр', gCheckSP: 'Оған қай жауап белгіленгенін айтпаймыз',
  gChecked: 'Жауаптардың бәрі сәйкес келді', gDoubts: '{0} сұрақта жауап сәйкес келмеді', gDoubtsP: 'Оларды формада белгілеп қоямыз, өзіңіз шешесіз',
  gUnchecked: 'Қайта тексеру болмады', gUncheckedP: 'Сұрақтарды өзіңіз қарап шығыңыз', gNext: 'Келесі бөлік: {0} сұрақ', gDone: 'Тест дайын', gDoneP: 'Форманы ашып жатырмыз',
  gLog: 'Не болып жатыр', gStop: 'Тоқтату', gStopWith: 'Осымен аяқтау ({0} сұрақ)', gFail: 'Тест құрылмады', gBack: 'Баптауға оралу', gElapsed: 'Өткен уақыт',
  gReady: '{0} / {1} сұрақ', gSlips: 'Жазылған сұрақтар', gMoreT: 'ЖИ арқылы сұрақ қосу', gAdd: 'Қосу',
  doubt: 'ЖИ бұл сұрақты қайта шешкенде басқа жауап шықты. Дұрыс жауабын өзіңіз тексеріңіз.', doubtOk: 'Тексердім'
});
const AI_NAMES = { 'gemma-4-26b-a4b-it': 'Gemma 4', 'gemma-4-31b-it': 'Gemma 4 31B', 'gemini-3.5-flash-lite': 'Gemini 3.5 Flash-Lite' };
const AI_ASK = ['mc', 'tf', 'multi', 'type', 'order', 'sort'];
/** Сұрақтар бөліп-бөліп сұралады. Түр көп болса, әр бөлікке кезекпен тиеді, сонда ешқайсысы қалып қоймайды */
const turn = (kinds, done, count) => Array.from({ length: Math.min(kinds.length, count) }, (_, i) => kinds[(done + i) % kinds.length]);
const aiName = m => AI_NAMES[m] || m || 'ЖИ';
const AI_SET = { subject: 'physics', grade: '', lang: 'kk', count: 10, kinds: ['mc'], level: 'medium', focus: [], options: 4, explain: 'short', pairs: true, check: true };
const aiKept = () => { try { return { ...AI_SET, ...JSON.parse(store.get('oina_ai')) }; } catch { return { ...AI_SET }; } };
const clock = s => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');

/* ---------- сұраныстар ---------- */
/** Журналды оқиды. Сервер жұмыс істеп жатқанда әр екі секунд сайын жаңа қадам бар-жоғын білеміз */
function follow(job, on) {
  let seen = 0, over = false, timer;
  const ask = async () => {
    try { const { log } = await api('genState', { job }, true); if (!over) for (; seen < log.length; seen++) on(log[seen]); } catch { /* қадамды көрсете алмасақ та, тест құрыла береді */ }
    if (!over) timer = setTimeout(ask, 1700);
  };
  timer = setTimeout(ask, 1100);
  return () => { over = true; clearTimeout(timer); return seen; };
}
/** Алдымен бес сұрақ сұраймыз: алғашқылары тезірек көрінеді. Кейін он-оннан */
async function generate(a, on = {}, stop) {
  let all = null;
  const halt = new Promise(ok => stop?.addEventListener('abort', () => ok(null)));
  for (let round = 0; round < 8 && (!all || all.questions.length < a.count); round++) {
    const had = all ? all.questions.length : 0, count = Math.min(had ? 10 : 5, a.count - had);
    const job = [...crypto.getRandomValues(new Uint8Array(12))].map(b => b.toString(16).padStart(2, '0')).join('');
    on.send?.(count, had);
    const steps = [], unfollow = follow(job, e => { steps.push(e.s); on.step?.(e, count); });
    let r;
    try { r = await Promise.race([api('generate', { ...a, job, count, kinds: turn(a.kinds, all?.questions.length || 0, count), avoid: [...a.avoid || [], ...(all ? all.questions.map(q => q.text) : [])] }), halt]); }
    catch (e) { if (all) { toast(errText(e)); break; } throw e; }
    finally { unfollow(); }
    if (!r) break;
    r.doubts?.forEach(i => { r.test.questions[i].doubt = true; });
    const seen = new Set(all ? all.questions.map(q => q.text) : []), fresh = r.test.questions.filter(q => !seen.has(q.text)).slice(0, a.count - had);
    if (!all) all = { ...r.test, questions: fresh }; else all.questions.push(...fresh);
    on.batch?.(fresh, r.doubts, steps, all.questions.length);
    if (!fresh.length) break;
  }
  return all;
}

/* ---------- сахна ---------- */
function forge(a, back) {
  const from = performance.now(), stop = new AbortController();
  const say = h('h2', {}), sub = h('p', {}), time = h('span', { cls: 'forge-time', title: t('gElapsed') }, '0:00');
  const place = (cls, art, label) => h('div', { cls: 'forge-stop ' + cls }, h('span', { cls: 'forge-pic' }, art), h('small', {}, label));
  const pic = src => h('img', { src: 'assets/' + src, alt: '', draggable: 'false' });
  const spots = { you: place('you', face(user), t('gYou')), server: place('server', icon('server', 34), t('gServer')),
    robot: place('robot', [h('i', { cls: 'glow' }), pic('robot.webp'), h('i', { cls: 'eye' }), h('i', { cls: 'eye two' }), h('i', { cls: 'tape' })], t('gWriter')),
    owl: a.check ? place('owl', [h('i', { cls: 'glow' }), pic('avatars/owl.webp')], t('gChecker')) : null };
  const letter = h('i', { cls: 'forge-letter' }, icon('plane', 30)), road = h('div', { cls: 'forge-road', 'aria-hidden': 'true' }, Object.values(spots), letter);
  const log = h('ol', { cls: 'forge-log' }), slips = h('ul', { cls: 'forge-slips' }), beads = h('div', { cls: 'pits', 'aria-hidden': 'true' }), ready = h('strong', {});
  const quit = btn(t('gStop'), () => { stop.abort(); quit.disabled = true; }, 'line');
  const foot = h('div', { cls: 'forge-foot' }, h('div', { cls: 'forge-sum' }, ready, beads), quit);
  const el = h('section', { cls: 'forge print', 'aria-busy': 'true' },
    h('div', { cls: 'forge-main' }, road, h('div', { cls: 'forge-say', role: 'status', 'aria-live': 'polite' }, say, sub), h('div', { cls: 'forge-wave', 'aria-hidden': 'true' }, Array.from({ length: 28 }, (_, i) => h('i', { style: `--i:${i}` })))),
    h('aside', { cls: 'forge-side' }, h('h3', {}, t('gLog'), time), log), h('div', { cls: 'forge-out' }, slips), foot);
  let at = 'you', done = 0, waiting = [], told = '', flight;

  const tick = setInterval(() => { if (!el.isConnected && performance.now() - from > 3000) return clearInterval(tick); time.textContent = clock((performance.now() - from) / 1000); }, 250);
  const point = key => { const e = spots[key].querySelector('.forge-pic'), r = e.getBoundingClientRect(), o = road.getBoundingClientRect(); return [r.x - o.x + r.width / 2, r.y - o.y + r.height / 2]; };
  /** Хат бір бекеттен екіншісіне ұшады. loop: жауап келгенше жолда тұрады */
  function travel(to, loop) {
    for (const [k, e] of Object.entries(spots)) e?.classList.toggle('on', k === (loop ? at : to));
    flight?.cancel();
    if (!el.isConnected || calm() || !letter.animate) { at = to; return; }
    const [x, y] = point(at), [u, v] = point(to), lift = Math.min(70, Math.abs(u - x) * .4), back = u < x;
    const path = Array.from({ length: 13 }, (_, i) => { const k = i / 12; return { transform: `translate(${x + (u - x) * k}px,${y + (v - y) * k - Math.sin(k * Math.PI) * lift}px) translate(-50%,-50%) rotate(${(back ? 180 : 0) + (k - .5) * 50}deg) scale(${.75 + Math.sin(k * Math.PI) * .45})`, opacity: k === 0 || k === 1 ? 0 : 1 }; });
    flight = letter.animate(path, { duration: loop ? 1500 : 750, iterations: loop ? Infinity : 1, easing: 'ease-in-out' });
    if (!loop) at = to;
  }
  function tell(head, text, mood) {
    say.textContent = head; sub.textContent = text || ''; el.dataset.mood = mood;
    if (told === head) return;
    told = head; log.querySelector('.now')?.classList.remove('now');
    log.append(h('li', { cls: 'now ' + mood }, h('time', {}, clock((performance.now() - from) / 1000)), h('span', {}, head)));
    log.scrollTop = log.scrollHeight;
    if (!calm() && say.animate) say.animate([{ transform: 'translateY(10px)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 320, easing: 'cubic-bezier(.2,1.42,.45,1)' });
  }
  function count(n) {
    ready.textContent = t('gReady', n, a.count);
    beads.replaceChildren(...Array.from({ length: a.count }, (_, i) => h('i', { cls: 'pit' + (i < n ? ' full' : i < n + waiting.length ? ' hop' : ''), style: `--c:${BALLS[i % 4]};--k:${DARK[i % 4]};--i:${i % 10}` })));
    quit.textContent = n ? t('gStopWith', n) : t('gStop');
  }
  /** Сұрақтың мәтіні роботтың аузынан шыққан қағаздай түседі */
  function deal(texts) {
    waiting = texts.map((x, i) => { const li = h('li', { cls: 'slip', style: `--i:${i};--turn:${[-1.1, .8, -.5, 1.2][(done + i) % 4]}deg` }, h('b', {}, String(done + i + 1)), rich(x), h('i', { cls: 'stamp' })); slips.append(li); return li; });
    count(done);
    waiting[0]?.scrollIntoView({ block: 'nearest', behavior: calm() ? 'auto' : 'smooth' });
  }
  const stamp = bad => waiting.forEach((li, i) => { const no = bad?.includes(i); li.classList.add(bad ? no ? 'unsure' : 'sure' : 'plain'); li.querySelector('.stamp').replaceChildren(icon(no ? 'search' : 'tick', 18)); });
  const step = (e, n) => ({
    got: () => { travel('server'); tell(t('gGot'), e.left === undefined ? '' : t('gGotP', e.left), 'got'); },
    ask: () => { travel('robot'); tell(t('gAsk', aiName(e.model)), t('gAskP', n, a.topic), 'write'); },
    busy: () => tell(t('gBusy', aiName(e.model)), t('gBusyP'), 'busy'), rest: () => tell(t('gRest'), t('gRestP'), 'busy'), broken: () => tell(t('gBroken', aiName(e.model)), t('gBrokenP'), 'busy'),
    read: () => tell(t('gRead'), t('gReadP'), 'read'),
    found: () => { deal(e.texts); tell(t('gFound', e.texts.length), '', 'read'); },
    check: () => { travel('owl'); tell(t('gCheckS', aiName(e.model)), t('gCheckSP'), 'check'); }, check_busy: () => tell(t('gBusy', aiName(e.model)), t('gBusyP'), 'busy'),
    checked: () => { stamp(e.bad); tell(e.bad.length ? t('gDoubts', e.bad.length) : t('gChecked'), e.bad.length ? t('gDoubtsP') : e.skip ? t('gSkip', e.skip) : '', e.bad.length ? 'busy' : 'good'); },
    unchecked: () => { stamp(null); tell(t('gUnchecked'), t('gUncheckedP'), 'busy'); }
  })[e.s]?.();
  const on = {
    send(n, had) { waiting = []; at = 'you'; count(had); if (had) log.append(h('li', { cls: 'part' }, t('gNext', n))); told = ''; travel('server', true); tell(t('gSend'), t('gSendP'), 'send'); },
    step,
    // Жауап журналдан бұрын келсе, көрсетілмей қалған қадамдарды осы жерден толықтырамыз
    batch(fresh, doubts, steps, total) {
      if (!steps.includes('found')) step({ s: 'found', texts: fresh.map(q => q.text) });
      if (a.check && !steps.includes('checked') && !steps.includes('unchecked')) step(doubts ? { s: 'checked', bad: doubts } : { s: 'unchecked' });
      else if (!a.check) stamp(null);
      done = total; waiting = []; count(total);
    }
  };
  // Сахна бетке қойылғаннан кейін басталады, әйтпесе хат ұшатын жолдың өлшемі белгісіз
  const run = Promise.resolve().then(() => generate(a, on, stop.signal)).then(async z => {
    if (!z) return null;
    quit.disabled = true; travel('you'); tell(t('gDone'), t('gDoneP'), 'good'); el.removeAttribute('aria-busy');
    if (el.isConnected && !calm()) { popPaper(say, true); await new Promise(r => setTimeout(r, 1500)); }
    return z;
  }).catch(e => {
    if (!e.code) console.error(e);
    flight?.cancel(); el.removeAttribute('aria-busy');
    tell(t('gFail'), errText(e), 'fail');
    foot.replaceChildren(btn([icon('back', 17), t('gBack')], back, 'line'));
    return undefined;
  }).finally(() => clearInterval(tick));
  count(0);
  return { el, run };
}

/* ---------- баптаулар ---------- */
/** Бірнеше нұсқадан біреуін (не бірнешеуін) таңдау: бәрі бірден көрініп тұрады */
function picks(name, options, value, many) {
  const box = h('div', { cls: 'picks-row', role: many ? 'group' : 'radiogroup' }, options.map(([v, label]) => h('label', {}, h('input', { type: many ? 'checkbox' : 'radio', name, value: String(v), checked: many ? value.includes(v) : String(v) === String(value) }), h('span', {}, label))));
  const got = () => [...box.querySelectorAll(':checked')].map(i => i.value);
  return [box, () => many ? got() : got()[0]];
}
const block = (title, box, hint) => { const id = 'g' + Math.random().toString(36).slice(2); box.setAttribute('aria-labelledby', id); return h('div', { cls: 'setting' }, h('p', { cls: 'label', id }, title, hint && h('small', {}, hint)), box); };
const flip = (label, on, hint) => { const i = h('input', { type: 'checkbox', role: 'switch', cls: 'flip', checked: on }); return [h('label', { cls: 'flip-row' }, i, h('span', {}, label, hint && h('small', {}, hint))), i]; };
function aiForm(kept) {
  const topic = h('textarea', { cls: 'topic', rows: 2, maxlength: 300, placeholder: t('gTopicPh') });
  const sj = subjectSelect(kept.subject), gr = gradeSelect(kept.grade, 'anyGr'), ln = h('select', {}, [['kk', 'Қазақша'], ['en', 'English']].map(([v, l]) => h('option', { value: v, selected: v === kept.lang }, l)));
  const words = (k, list) => list.map(v => [v, t(k + '_' + v)]);
  const [cn, count] = picks('gc', [5, 10, 15, 20, 30].map(v => [v, String(v)]), kept.count), [kd, kinds] = picks('gk', words('kind', AI_ASK), kept.kinds, true), [lv, level] = picks('gl', words('gLevel', ['easy', 'medium', 'hard', 'mix']), kept.level);
  const [fc, focus] = picks('gf', words('gFocus', ['theory', 'tasks', 'formulas', 'life', 'errors', 'facts']), kept.focus, true), [op, options] = picks('go', [[3, '3'], [4, '4']], kept.options), [ex, explain] = picks('ge', words('gExplain', ['none', 'short', 'full']), kept.explain);
  const [pr, pairs] = flip(t('gPairs'), kept.pairs), [ck, check] = flip(t('gCheck'), kept.check, t('gCheckP'));
  const size = h('small', { cls: 'hint' }, t('gSourceN', 0)), source = h('textarea', { rows: 7, maxlength: 8000, 'aria-label': t('gSource'), oninput: () => { size.textContent = t('gSourceN', source.value.length); } }), wish = h('input', { maxlength: 400, placeholder: t('gWishPh') });
  const el = [h('label', {}, t('topic'), topic), h('div', { cls: 'three' }, h('label', {}, t('subject'), sj), h('label', {}, t('grade'), gr), h('label', {}, t('testLang'), ln)),
    block(t('gCount'), cn), block(t('gKind'), kd, t('gKindHint')), block(t('gLevel'), lv), block(t('gFocus'), fc, t('gFocusHint')),
    h('details', { cls: 'fold' }, h('summary', {}, icon('file', 20), t('gSource')), h('p', { cls: 'hint' }, t('gSourceP')), source, size),
    h('details', { cls: 'fold' }, h('summary', {}, icon('pen', 20), t('gMore')), h('div', { cls: 'pair-set' }, block(t('gExplain'), ex), block(t('gOptions'), op)), h('label', {}, t('gWish'), wish), ck, pr)];
  const read = () => {
    const set = { subject: sj.value, grade: gr.value, lang: ln.value, count: Number(count()), kinds: kinds().length ? kinds() : ['mc'], level: level(), focus: focus(), options: Number(options()), explain: explain(), pairs: pairs.checked, check: check.checked };
    store.set('oina_ai', JSON.stringify(set), true);
    return { ...set, topic: topic.value.trim(), source: source.value.trim(), wish: wish.value.trim() };
  };
  const ok = () => { if (topic.value.trim().length >= 3) return true; toast(t('e_no_topic')); topic.focus(); return false; };
  return { el, read, ok };
}

function newPage(show) {
  const file = h('input', { type: 'file', accept: '.json,.csv,.xlsx', hidden: true, onchange: async () => {
    const f = file.files[0]; file.value = '';
    if (f) try { openDraft(await readTest(f)); } catch (e) { console.warn(e); toast(errText(e.code ? e : fail('bad_test'))); }
  } });
  const form = aiForm(aiKept()), answer = h('textarea', {}), page = view;
  const make = btn([icon('spark', 19), t('generate')], async () => {
    if (!form.ok()) return;
    const f = forge(form.read(), () => { f.el.replaceWith(ways); ways.querySelector('.topic').focus(); });
    ways.replaceWith(f.el); scrollTo({ top: 0, behavior: calm() ? 'auto' : 'smooth' });
    const z = await f.run;
    if (z === null) { f.el.replaceWith(ways); return; }
    if (!z) return;
    if (page === view) openDraft(z); else { draft = { id: '', test: Object.assign(blank(), z), public: false, dirty: true }; toast(t('genReady')); }
  }, 'big');
  const ways = h('div', { cls: 'ways' },
    h('section', { cls: 'way ai' }, h('div', { cls: 'way-top' }, h('div', {}, h('h2', {}, t('byAi')), h('p', {}, t(user.ai ? 'byAiP' : 'aiOff'))), h('img', { src: 'assets/robot.webp', alt: '', draggable: 'false' })), form.el,
      user.ai ? make : [btn(t('copyPrompt'), () => form.ok() && copy(prompt_(form.read())), 'line'), h('label', {}, t('pasteAns'), answer),
        btn(t('openAns'), () => { try { openDraft(fromJson(answer.value)); } catch (e) { toast(t('e_bad_test')); } })]),
    h('section', { cls: 'way file' }, modeArt('file'), h('h2', {}, t('fromFile')), h('p', {}, t('fromFileP')), file, h('button', { type: 'button', cls: 'linkish', style: 'text-align:left', onclick: () =>
      saveFile('oina-ulgi.csv', '\ufeff' + ('Сұрақ;Дұрыс жауап;Қате 1;Қате 2;Қате 3;Қате 4;Түсіндірме\r\nКүш қандай бірлікпен өлшенеді?;Ньютон;Джоуль;Ватт;Паскаль;;Бірлік Исаак Ньютонның құрметіне аталған\r\nДыбыс вакуумда тарайды;Бұрыс;;;;;Дыбысқа орта керек'), 'text/csv') }, t('template')),
      btn(t('choose'), () => file.click())),
    h('section', { cls: 'way hand' }, modeArt('form'), h('h2', {}, t('formNew')), h('p', {}, t('formNewP')), link(t('formGo'), 'formedit')),
    h('section', { cls: 'way hand' }, modeArt('pen'), h('h2', {}, t('byHand')), h('p', {}, t('byHandP')), btn(t('openForm'), () => { if (!draft || draft.id || !draft.dirty) draft = { id: '', test: blank(), public: false }; go('edit'); })));
  show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('newT'))), ways));
}
/** Дайын тестке сұрақ қосу: сол баптаулар, сол сахна */
function aiMore(x, add) {
  const kept = aiKept(), topic = h('input', { maxlength: 300, 'aria-label': t('topic'), placeholder: x.title || t('topic') });
  const [cn, count] = picks('mc', [3, 5, 10].map(v => [v, String(v)]), 5), [kd, kinds] = picks('mk', AI_ASK.map(v => [v, t('kind_' + v)]), kept.kinds, true), [lv, level] = picks('ml', ['easy', 'medium', 'hard'].map(v => [v, t('gLevel_' + v)]), kept.level === 'mix' ? 'medium' : kept.level);
  const go_ = btn([icon('spark', 18), t('gAdd')], async () => {
    const about = topic.value.trim() || x.title.trim();
    if (about.length < 3) { toast(t('e_no_topic')); return topic.focus(); }
    const back = () => f.el.replaceWith(el);
    const f = forge({ ...kept, topic: about, subject: x.subject, grade: x.grade, lang: x.lang, count: Number(count()), kinds: kinds().length ? kinds() : ['mc'], level: level(), pairs: false, avoid: x.questions.map(q => q.text).filter(Boolean) }, back);
    el.replaceWith(f.el); f.el.scrollIntoView({ block: 'center', behavior: calm() ? 'auto' : 'smooth' });
    const z = await f.run;
    if (z === undefined) return;
    back(); if (z) add(z.questions);
  });
  const el = h('section', { cls: 'panel aimore' }, h('h3', {}, t('gMoreT')), h('label', {}, t('topic'), topic), h('div', { cls: 'pair-set' }, block(t('gCount'), cn), block(t('gKind'), kd)), block(t('gLevel'), lv), go_);
  return el;
}
/** ЖИ рұқсаты жоқ мұғалімге: осы мәтінді кез келген чатқа қоюға болады */
function prompt_(a) {
  const level = { easy: 'жеңіл, негізгі ұғымдарға', medium: 'орташа, түсінуге', hard: 'қиын, бірнеше қадам ойлауға', mix: 'жеңілінен қиынына қарай' }[a.level];
  const explain = { none: 'explanation өрісін бос қалдыр.', short: 'explanation: бір қысқа сөйлем.', full: 'explanation: шешуін қадамдап жаз.' }[a.explain], wrong = a.options - 1;
  return `Мектеп тестін құрастыр. Тақырып: ${a.topic}. Пән: ${t('s_' + a.subject)}. Сынып: ${a.grade || 'кез келген'}. Тест тілі: ${{ kk: 'қазақ тілі', en: 'ағылшын тілі' }[a.lang]}. Сұрақ саны: ${a.count}. Жұп саны: ${a.pairs ? Math.min(12, a.count) : 0}. Қиындығы: ${level}.${a.focus.length ? ' Сұрақтар мыналарға арналсын: ' + a.focus.map(k => t('gFocus_' + k).toLowerCase()).join(', ') + '.' : ''}${a.wish ? ' Қосымша тілек: ' + a.wish + '.' : ''}
Рұқсат етілген сұрақ түрлері (араластырып қолдан): ${a.kinds.map(k => ({ mc: 'mc: бір дұрыс жауап', tf: `tf: бір анық тұжырым, options дәл ["${TF[a.lang][0]}","${TF[a.lang][1]}"], correct 0 (дұрыс) не 1 (бұрыс)`, multi: 'multi: бірнеше дұрыс жауап, correct нөмірлер тізімі', type: 'type: жауабы бір сөз не сан, text ішінде ___ болуы мүмкін, answers қабылданатын жазылулар', order: 'order: options дұрыс ретімен', sort: 'sort: groups ішінде 2-3 топ, әрқайсысында 2-4 сөз' })[k]).join('; ')}.
Таңдау сұрағында дәл бір дұрыс жауап және шындыққа ұқсас ${wrong === 2 ? 'екі' : 'үш'} қате жауап болсын. correct өрісі: дұрыс жауаптың нөмірі, санау 0-ден басталады, оны әр сұрақта өзгертіп отыр. ${explain} Формулаларды $ белгілерінің арасына LaTeX түрінде жаз, бөлшекті \\frac арқылы жаз, JSON ішінде кері қиғаш сызықты екі рет жаз. Жұптар: термин және қысқа анықтама немесе формула, қайталанбасын.${a.source ? '\nСұрақтар тек мына мәтінге сүйенсін:\n<<<\n' + a.source + '\n>>>' : ''}
Тек JSON қайтар, түсіндірме жазба, дәл мына үлгімен:
{"title":"","subject":"${a.subject}","grade":"${a.grade}","lang":"${a.lang}","questions":[${a.kinds.map(k => ({ mc: `{"kind":"mc","text":"","options":[${Array(a.options).fill('""').join(',')}],"correct":0,"explanation":""}`, tf: `{"kind":"tf","text":"","options":["${TF[a.lang][0]}","${TF[a.lang][1]}"],"correct":0,"explanation":""}`, multi: '{"kind":"multi","text":"","options":["","","",""],"correct":[0,2],"explanation":""}', type: '{"kind":"type","text":"","answers":[""],"explanation":""}', order: '{"kind":"order","text":"","options":["","",""],"explanation":""}', sort: '{"kind":"sort","text":"","groups":[{"name":"","items":[""]}],"explanation":""}' })[k]).join(',')}],"pairs":[{"left":"","right":""}]}`;
}
