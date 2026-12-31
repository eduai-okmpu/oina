'use strict';
/* Жауаптар тарихы және қателермен жұмыс */
Object.assign(I18N, {
  hsEmpty: 'Аккаунтпен ойнаған викториналарыңыз бен эфирлеріңіз осында жиналады.', hsLive: 'Эфир', hsQuiz: 'Викторина', hsPlace: '{0} ойыншының ішінде {1}-орын', hsRight: '{0} / {1} дұрыс', hsLeft: '{0} қате қалды', hsClean: 'Бәрі дұрыс', hsDone: 'Қателер түзетілді',
  hsOpen: 'Қарау', hsFix: 'Қателермен жұмыс', hsAll: 'Барлығы', hsBad: 'Қателер', hsYours: 'Сіздің жауабыңыз', hsNone: 'Жауап берілмеді', hsTrue: 'Дұрыс жауап', hsFixed: 'Түзетілді', hsBack: 'Тарихқа', hsNoBad: 'Бұл ойында қате жоқ.',
  hsRest: 'Қалғаны: {0}', hsWin: 'Барлық қате түзетілді!', hsWinP: '{0} сұрақты қайта орындап шықтыңыз.', hsAgain: 'Қате сұрақ соңында қайта келеді', hsSaveErr: 'Нәтиже сақталмады, бірақ жаттығу аяқталды.'
});
const readAnswers = s => s.split(',').map(x => { const [q, v] = x.split(':'); return [Number(q), v]; });
const doneSet = g => new Set(g.fixed ? g.fixed.split(',').map(Number) : []);
const pastDate = x => { const d = new Date(x); return isNaN(d) ? '' : day(x) + ', ' + String(d.getHours()).padStart(2, '0') + ':' + String(d.getMinutes()).padStart(2, '0'); };
/** Ойынның сұрақтарын жауаптармен біріктіреді. bad: әлі түзетілмеген қате */
async function pastGame(id) {
  // Ойын да, сұрақтары да қолда болса, серверге бармаймыз
  let game = (await have('history') || []).find(g => g.game === id), test = game && (sample(game.snap)?.test || (/^D-/.test(game.snap) ? (await getTest(game.snap)).test : db.pasts.get(game.snap)));
  if (game && !test) { const [k, v] = game.snap.split('@'), had = db.tests.get(k); if (had && had.card.updated === v) test = had.test; }
  if (!test) { const r = await api('historyGet', { game: id }); game = r.game; test = r.test || sample(r.game.snap)?.test; if (r.test) db.pasts.set(game.snap, test); }
  const r = { game };
  if (!test) throw fail('no_history');
  const done = doneSet(r.game);
  const items = readAnswers(r.game.answers).filter(([q]) => test.questions[q]).map(([q, a]) => { const x = test.questions[q], { ok, f } = readAnswer(x, a); return { q, a, x, ok, f, fixed: !ok && done.has(q) }; });
  return { game: r.game, items, bad: items.filter(i => !i.ok && !i.fixed) };
}

async function historyPage(show, id, act) {
  document.title = t('history') + ' | Ойна';
  if (id && act === 'fix') return fixPage(show, id);
  if (id) return pastPage(show, id);
  await have('history');
  const draw = () => { const games = db.history || []; return show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('history')), pastTabs('history')),
    games.length ? games.map(g => {
      const wrong = g.total - g.right, left = Math.max(0, wrong - doneSet(g).size), part = g.total ? g.right / g.total : 0;
      return h('article', { cls: 'past-row' },
        h('div', { cls: 'past-dial', style: `--p:${part}`, 'aria-hidden': 'true' }, h('b', {}, Math.round(part * 100) + '%')),
        h('div', { cls: 'past-what' }, h('h3', {}, rich(g.title)), h('p', {}, h('span', { cls: 'badge' + (g.mode === 'live' ? ' streak' : '') }, icon(g.mode === 'live' ? 'signal' : 'quiz', 16), t(g.mode === 'live' ? 'hsLive' : 'hsQuiz')), ' ', pastDate(g.at)),
          h('p', { cls: 'hint' }, [t('hsRight', g.right, g.total), t('points', g.score), g.mode === 'live' && t('hsPlace', g.players, g.place)].filter(Boolean).join(' · '))),
        h('div', { cls: 'past-act' }, h('span', { cls: left ? 'err' : 'ok-text' }, left ? t('hsLeft', left) : t(wrong ? 'hsDone' : 'hsClean')),
          h('div', { cls: 'row' }, left > 0 && link(t('hsFix'), `history/${g.game}/fix`, 'sm'), link(t('hsOpen'), 'history/' + g.game, 'line sm'))));
    }) : h('div', { cls: 'empty' }, icon('history', 36), h('p', {}, t('hsEmpty')), link(t('toCatalog'), 'catalog')))); };
  show.refresh = draw;
  await draw();
}

async function pastPage(show, id) {
  const { game: g, items, bad } = await pastGame(id);
  let only = bad.length > 0;
  const list = h('div', { cls: 'past-list' }), tabs = h('div', { cls: 'switch words', role: 'group', 'aria-label': t('questions') }, [[true, 'hsBad'], [false, 'hsAll']].map(([v, k]) => h('button', { type: 'button', onclick: () => { only = v; draw(); } }, t(k))));
  const line = (label, node, cls, glyph) => h('p', { cls }, icon(glyph, 18), h('span', {}, h('small', {}, t(label)), node));
  function draw() {
    [...tabs.children].forEach((b, k) => b.setAttribute('aria-pressed', String((k === 0) === only)));
    const got = items.filter(i => !only || !i.ok);
    list.replaceChildren(...(got.length ? got.map(i => h('article', { cls: 'panel past-q' + (i.ok ? ' ok' : i.fixed ? ' fixed' : '') },
      h('h3', {}, h('span', { cls: 'past-n' }, String(items.indexOf(i) + 1)), gapText(i.x.text), i.fixed && h('span', { cls: 'mark' }, t('hsFixed'))),
      i.f === null ? line('hsYours', ownAnswer(i.x, i.a), 'said-line', 'poll') : [!i.ok && line('hsYours', ownAnswer(i.x, i.a), 'was', 'close'), line(i.ok ? 'hsYours' : 'hsTrue', trueAnswer(i.x), 'must', 'tick')], i.x.explanation && h('p', { cls: 'hint' }, rich(i.x.explanation)), !i.ok && i.x.simple && h('details', { cls: 'simple' }, h('summary', {}, t('simpler')), h('p', {}, rich(i.x.simple))), !i.ok && whyBtn(i.x, i.a)))
      : [h('div', { cls: 'empty' }, icon('tick', 36), h('p', {}, t('hsNoBad')))]));
  }
  draw();
  await show(h('div', { cls: 'wrap page' }, link([icon('back', 17), t('hsBack')], 'history', 'back'),
    h('div', { cls: 'head' }, h('div', {}, h('h1', {}, rich(g.title)), h('p', { cls: 'hint' }, [t(g.mode === 'live' ? 'hsLive' : 'hsQuiz'), pastDate(g.at), t('hsRight', g.right, g.total), t('points', g.score), g.mode === 'live' && t('hsPlace', g.players, g.place)].filter(Boolean).join(' · '))),
      bad.length > 0 && link([icon('replay', 18), t('hsFix')], `history/${id}/fix`)), tabs, list));
}

/** Қате сұрақтар дұрыс жауап берілгенше кезекке қайта түседі */
async function fixPage(show, id) {
  const { game: g, bad } = await pastGame(id);
  if (!bad.length) return go('history/' + id);
  const box = h('div', { cls: 'play' }), life = new AbortController(), queue = shuffle(bad), all = queue.length, done = [];
  const st = { mode: 'quiz', practice: true, paused: false, over: false, keys: null, raf: 0 };
  if (!await show(box)) return;
  document.body.classList.add('playing');
  document.addEventListener('keydown', e => { if (!e.altKey && !e.ctrlKey && !e.metaKey && !e.repeat) st.keys?.(e); }, { signal: life.signal });
  stopGame = () => { life.abort(); cancelAnimationFrame(st.raf); save().catch(() => {}); };
  let sent = 0;
  const save = async () => { if (done.length > sent) { sent = done.length; const { fixed, days } = await api('historyFix', { game: id, fixed: [...done] }); change(() => { if (days) keepUser({ days }); const x = db.history?.find(y => y.game === id); if (x) x.fixed = fixed; }); } };
  const top = () => h('header', { cls: 'play-top' }, h('div', { cls: 'game-brand' }, h('img', { src: 'assets/logo.svg', alt: '' }), 'Ойна'), h('span', { cls: 'play-name' }, rich(g.title)), soundButton('oina_sound'), btn([icon('quit', 18), t('quit')], () => go('history/' + id), 'line sm leave'));
  async function next() {
    if (!queue.length) return finish();
    const i = queue[0];
    box.replaceChildren(top(), h('div', { cls: 'game-row' }, h('strong', {}, t('hsFix')), progressRow(done.length, all), h('span', { cls: 'badge' }, t('hsRest', queue.length))),
      askEl(st, i.x, 0, ok => { queue.shift(); if (ok) done.push(i.q); else { queue.push(i); toast(t('hsAgain'), true); } }, next, () => false));
    $app.focus({ preventScroll: true }); scrollTo(0, 0);
  }
  async function finish() {
    st.keys = null;
    const note = h('p', { cls: 'best', role: 'status' }, t('wait'));
    const panel = h('section', { cls: 'result print' }, icon('tick', 64), h('h1', {}, t('hsWin')), h('p', {}, t('hsWinP', all)), note, h('div', { cls: 'result-actions' }, link(t('hsBack'), 'history'), link(t('toCatalog'), 'catalog', 'line')));
    box.replaceChildren(top(), panel); popPaper(panel.querySelector('h1'), true); sfx('fanfare');
    try { await save(); note.textContent = t('saved'); } catch (e) { note.textContent = e.code === 'net' ? t('hsSaveErr') : errText(e); }
  }
  next();
}

/** Қатені ЖИ түсіндіреді. Мұғалім алдын ала жазған қарапайым түсіндірме болса, ол бәріне бірден көрінеді */
function whyBtn(q, v) {
  if (!user?.pro || (user.pro.max !== 'inf' && user.pro.max < 1)) return null;
  const box = h('div', { cls: 'why' }), b = btn([icon('spark', 17), t('whyAsk')], () => busy(b, async () => {
    const r = await api('aiEdit', { what: 'why', list: [q], answer: ownAnswer(q, v).textContent ?? String(ownAnswer(q, v)), lang: 'kk' }); change(() => { user.pro = r.pro; });
    box.replaceChildren(h('p', {}, icon('spark', 18), h('span', {}, rich(r.text))));
  }, t('whyWait')), 'line sm');
  box.append(b); return box;
}
