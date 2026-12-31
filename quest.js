'use strict';
/* Күн тапсырмасы мен мұрағаты, күн сериясы және жетістіктер */
Object.assign(I18N, {
  dqToday: 'Бүгінгі тапсырма', dqArchive: 'Өткен күндердің тапсырмалары', dqPlay: 'Бастау', dqAgain: 'Қайта ойнау', dqDone: 'Орындалды: {0} ұпай', dqMaking: 'ЖИ бүгінгі тапсырманы дайындап, жауаптарын тексеріп жатыр. Бір минуттай уақыт алады.', dqWait: 'Бүгінгі тапсырма әлі дайындалып жатыр. Сәл кейін қайта қараңыз.', dqBonus: 'Алғаш орындағанға +10 тиын', dqNoArchive: 'Мұрағат бүгіннен басталады.', dqN: '{0} сұрақ', dqRemake: 'Басқа тапсырма құру', dqRemade: 'Тапсырма жаңарды', dqLeft: 'Келесі тапсырмаға {0} қалды', dqHM: '{0} сағ {1} мин',
  prStreak: 'Күн сериясы', prNow: '{0} күн', prNone: 'Серия әлі басталған жоқ', prBest: 'Рекорд', prTotal: 'Ойнаған күн', prIce: 'Қорғаныс', prHow: 'Күніне бір ойынды аяқтасаңыз, серия жалғасады. Қатарынан 7 күн сайын бір қорғаныс күні беріледі (ең көбі екеу): бір күн қалып қойса, серияны сол сақтайды.', prTodayYes: 'Бүгінгі күн есептелді', prTodayNo: 'Бүгін әлі ойнаған жоқсыз', prMarks: 'Жиналған белгілер', prOpen: '{0} / {1} ашылды', prNew: 'Жаңа жетістік: {0}', prPlayNow: 'Күн тапсырмасын орындау'
});
/** [белгі, суреті, атауы, шарты, керек сан, қазіргі сан]. Сан браузердегі деректен есептеледі, қосымша сұраныс жоқ */
const MARKS = (() => {
  const sum = (list, f) => (list || []).reduce((n, x) => n + f(x), 0), games = m => sum(db.saves, s => !m || s.mode === m ? s.games : 0), hist = f => (db.history || []).filter(f).length;
  return [
    ['first', 'art/sneaker', 'Алғашқы қадам', 'Бірінші ойынды аяқтаңыз', 1, () => games()], ['gamer', 'art/gamepad', 'Ойыншы', '25 ойын аяқтаңыз', 25, () => games()], ['master', 'art/star', 'Майталман', '100 ойын аяқтаңыз', 100, () => games()],
    ['perfect', 'art/target', 'Мінсіз', 'Викторинаны бірде-бір қатесіз өтіңіз', 1, () => hist(g => g.total >= 5 && g.right === g.total)], ['flawless', 'art/diamond', 'Дәлдік шебері', 'Он викторинаны қатесіз өтіңіз', 10, () => hist(g => g.total >= 5 && g.right === g.total)],
    ['week', 'art/candle', 'Бір апта', '7 күн қатарынан ойнаңыз', 7, () => user.days?.best || 0], ['month', 'art/campfire', 'Бір ай', '30 күн қатарынан ойнаңыз', 30, () => user.days?.best || 0], ['hundred', 'art/torch', 'Жүз күн', 'Барлығы 100 күн ойнаңыз', 100, () => user.days?.total || 0],
    ['daily', 'art/alarm', 'Күн қонағы', 'Бірінші күн тапсырмасын орындаңыз', 1, () => (db.saves || []).filter(s => /^D-/.test(s.test) && s.games).length], ['daily2', 'art/hourglass', 'Тұрақты қонақ', '15 күн тапсырмасын орындаңыз', 15, () => (db.saves || []).filter(s => /^D-/.test(s.test) && s.games).length],
    ['fixer', 'art/pencil', 'Қатемен жұмыс', '20 қатені түзетіңіз', 20, () => sum(db.history, g => g.fixed ? g.fixed.split(',').length : 0)], ['live', 'art/mic', 'Эфирде', 'Эфирге қатысыңыз', 1, () => hist(g => g.mode === 'live')], ['winner', 'art/cup', 'Жеңімпаз', 'Кемінде 4 адамдық эфирде бірінші болыңыз', 1, () => hist(g => g.mode === 'live' && g.place === 1 && g.players >= 4)],
    ['cross', 'cross', 'Сөзжұмбақшы', 'Кроссвордты аяғына дейін шешіңіз', 1, () => games('cross')], ['cards', 'cards', 'Есте сақтау', 'Карточка жинағын толық жаттап шығыңыз', 1, () => games('cards')], ['pairs', 'pairs', 'Жұп іздеуші', '«Жұбын тапты» он рет ойнаңыз', 10, () => games('pairs')],
    ['author', 'art/typewriter', 'Автор', 'Өз тестіңізді жасаңыз', 1, () => (db.mine || []).length], ['author2', 'books', 'Кітапхана', '10 тест жасаңыз', 10, () => (db.mine || []).length], ['open', 'art/megaphone', 'Жомарт', 'Тестіңізді каталогқа шығарыңыз', 1, () => (db.mine || []).filter(c => c.public === 'yes').length], ['survey', 'form', 'Зерттеуші', 'Сауалнамаңызға 10 жауап жинаңыз', 10, () => Math.max(0, ...(db.forms || []).map(f => f.count))],
    ['style', 'art/bowtie', 'Сәнқой', 'Кейіпкеріңізді безендіріңіз', 1, () => user.look ? 1 : 0], ['closet', 'art/chest', 'Коллекционер', 'Дүкеннен 5 зат алыңыз', 5, () => (user.owned || []).length]
  ];
})();
/** Жаңадан ашылғандарын серверге бір рет жібереді, сонда дерек кейін өшсе де, белгі қалады */
async function checkMarks() {
  if (!user || !db.saves) return;
  const had = new Set(user.marks || []), fresh = MARKS.filter(([id, , , , need_, now]) => !had.has(id) && now() >= need_);
  if (!fresh.length) return;
  change(() => keepUser({ marks: [...had, ...fresh.map(m => m[0])] }));
  fresh.slice(0, 2).forEach((m, i) => setTimeout(() => { toast(t('prNew', m[2]), false, pic(m[1])); sfx('good'); }, 900 + i * 4200));
  try { await api('marks', { ids: fresh.map(m => m[0]) }, true); } catch { change(() => keepUser({ marks: [...had] })); }
}
async function progressPage(show) {
  document.title = t('progress') + ' | Ойна';
  await have('saves');
  const draw = () => {
    const d = user.days || { now: 0, best: 0, total: 0, ice: 0 }, got = new Set(user.marks || []);
    const stat = (v, l) => h('div', {}, h('strong', {}, String(v)), h('span', {}, t(l)));
    return show(h('div', { cls: 'wrap page' }, h('div', { cls: 'head' }, h('h1', {}, t('progress'))),
      h('section', { cls: 'streak-card print' + (d.today ? ' lit' : '') }, h('div', { cls: 'big-flame' }, artPic('flame'), h('b', {}, String(d.now))),
        h('div', {}, h('h2', {}, d.now ? t('prNow', d.now) : t('prNone')), h('p', {}, h('b', {}, t(d.today ? 'prTodayYes' : 'prTodayNo')), '. ', t('prHow')), h('div', { cls: 'streak-stats' }, stat(d.best, 'prBest'), stat(d.total, 'prTotal'), stat(d.ice, 'prIce')), !d.today && link([icon('calendar', 18), t('prPlayNow')], 'daily'))),
      h('div', { cls: 'cat-head' }, h('h2', {}, t('prMarks')), h('span', { cls: 'counter' }, t('prOpen', MARKS.filter(m => got.has(m[0]) || m[5]() >= m[4]).length, MARKS.length))),
      h('div', { cls: 'marks' }, MARKS.map(([id, glyph, name, how, need_, now], i) => { const on = got.has(id) || now() >= need_, n = Math.min(need_, now()); return h('article', { cls: 'badge-card' + (on ? ' on' : ''), style: `--field:${PAPER[i % 6]};--ink2:${INK[i % 6]}` }, h('span', { cls: 'seal' }, pic(glyph)), h('div', {}, h('h3', {}, name), h('p', {}, how), !on && need_ > 1 && h('div', { cls: 'meter', 'aria-label': n + ' / ' + need_ }, h('i', { style: `width:${100 * n / need_}%` }), h('small', {}, n + ' / ' + need_)))); }))));
  };
  show.refresh = draw; await draw(); checkMarks();
}
async function dailyPage(show) {
  document.title = t('dailyT') + ' | Ойна';
  await Promise.all([have('list'), need('daily.js')]);
  const left = () => { const now = new Date(Date.now() + 5 * 36e5), m = 1440 - now.getUTCHours() * 60 - now.getUTCMinutes(); return t('dqLeft', t('dqHM', Math.floor(m / 60), m % 60)); };
  const today = () => db.daily?.find(d => d.day === db.today), saved = d => (db.saves || []).find(s => s.test === 'D-' + d.day && s.mode === 'quiz' && s.games);
  const remake = user?.admin && btn(t('dqRemake'), () => busy(remake, async () => { const r = await api('adminDaily'); if (!r.daily) return toast(t('dqWait')); change(() => { db.daily = [r.daily, ...db.daily.filter(x => x.day !== r.daily.day)]; }); toast(t('dqRemade')); draw(); }, t('gWaitShort')), 'line sm');
  const draw = () => {
    const d = today(), x = d && dailyTest(d), s = d && saved(d), old = (db.daily || []).filter(z => z.day !== db.today);
    return show(h('div', { cls: 'wrap page' }, h('section', { cls: 'day-hero print' }, h('div', { cls: 'day-date' }, h('b', {}, db.today ? String(Number(db.today.slice(8))) : ''), h('span', {}, db.today ? KK_MONTHS[Number(db.today.slice(5, 7)) - 1] : '')),
        h('div', {}, h('p', {}, t('dqToday')), h('h1', {}, x ? rich(x.test.title) : t('dailyT')), x ? h('p', {}, t('dqN', x.test.questions.length) + ' · ' + (s ? t('dqDone', s.best) : t('dqBonus'))) : h('p', { role: 'status' }, t('dqMaking')), x ? h('div', { cls: 'row' }, link([icon('play', 18), t(s ? 'dqAgain' : 'dqPlay')], `play/D-${d.day}/quiz`, 'big'), remake) : loader(), h('small', {}, left())), artPic(['globe', 'bulb', 'plane', 'hourglass', 'lens', 'typewriter', 'gamepad'][Number((db.today || '0').slice(-2)) % 7], 'day-art')),
      h('h2', { cls: 'sect' }, t('dqArchive')), old.length ? h('div', { cls: 'day-list' }, old.map(z => { const y = dailyTest(z), done = saved(z), date = new Date(z.day + 'T00:00:00'); return h('a', { cls: 'day-item' + (done ? ' done' : ''), href: `#/play/D-${z.day}/quiz` }, h('b', {}, String(date.getDate())), h('div', {}, h('strong', {}, rich(y.test.title)), h('small', {}, date.getDate() + ' ' + KK_MONTHS[date.getMonth()] + ' · ' + (done ? t('dqDone', done.best) : t('dqN', y.test.questions.length)))), icon(done ? 'tick' : 'play', 20)); })) : nothing('box', t('dqNoArchive'))));
  };
  show.refresh = draw; await draw();
  if (!today()) for (let k = 0; k < 8 && !today() && current === show; k++) { try { const r = await api('daily', {}, true); if (r.daily) { change(() => { db.daily = [r.daily, ...db.daily.filter(x => x.day !== r.daily.day)]; db.today = r.daily.day; }); if (current === show) draw(); break; } } catch { /* келесі ретте */ } await new Promise(r => setTimeout(r, 9000)); }
}
