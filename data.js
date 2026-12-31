'use strict';
/* Деректер қоймасы. Сервер барлығын бір жауаппен береді (start), беттер осы жерден алады.
   Бетке қайта кіргенде сұраныс кетпейді. Бес минуттан ескірген дерек өзі жаңарады, ал бетті толық жаңартса, бәрі қайта алынады:
   қойма тек жадта тұрады. */
const FRESH = 5 * 60000, PRIVATE_DATA = ['mine', 'saves', 'history', 'admin', 'forms'];
const db = { at: 0, rev: 0, list: null, mine: null, saves: null, history: null, admin: null, forms: null, daily: null, today: '', tests: new Map(), pasts: new Map() };
let loading = null, triedAt = 0, actedAt = Date.now();
const isStale = () => Date.now() - db.at > FRESH;

function fill(r) {
  const cards = new Map([...r.list, ...(r.mine || []), ...(r.extra ? [r.extra] : [])].map(c => [c.id, c])), tests = new Map();
  for (const [id, card] of cards) {
    const had = db.tests.get(id);
    if (r.tests[id]) tests.set(id, { card, test: r.tests[id] });
    else if (had && had.card.updated === card.updated) tests.set(id, { card, test: had.test });
  }
  db.tests = tests; db.list = r.list; db.at = Date.now(); db.daily = r.daily || []; if (db.today !== r.today) db.asked = false; db.today = r.today || '';
  for (const k of PRIVATE_DATA) db[k] = r[k] || null;
}
/** Аккаунт ауысқанда жеке деректер қалмауы керек */
function forgetPrivate() {
  db.rev++; db.pasts.clear();
  for (const k of PRIVATE_DATA) db[k] = null;
  for (const [id, x] of db.tests) if (x.card.public !== 'yes') db.tests.delete(id);
}
/** Бір мезгілде тек бір сұраныс жүреді. Жауап келгенше бірдеңе өзгерсе, ескі жауап жаңасын басып кетпейді */
function load() {
  return loading ||= (async () => {
    triedAt = Date.now();
    const [page, id] = location.hash.slice(2).split('/');
    for (let k = 0; ; k++) {
      const rev = db.rev, r = await api('start', ['test', 'play', 'edit', 'host'].includes(page) && id && !/^D-/.test(id) ? { test: id } : {}, true);
      if (rev !== db.rev && k < 3) { if (db.at && !isStale()) return; continue; }
      if (r.expired && token) { expired(); r.user = null; }
      const had = user;
      fill(r);
      if (r.user && token) keepUser(r.user);
      if (had?.coins !== user?.coins || had?.name !== user?.name || had?.avatar !== user?.avatar || had?.admin !== user?.admin) drawTop();
      onUser?.(); redraw(had);
      return;
    }
  })().finally(() => { loading = null; });
}
function refresh() { if (Date.now() - triedAt > 30000) load().catch(() => {}); }
/** Дерек бар болса, бірден қайтарады; ескірсе, фонда жаңартады */
async function have(key) {
  if (!db.at || (db[key] === null && (key === 'list' || user))) await load();
  else if (isStale()) refresh();
  return db[key];
}
/** Осы браузерде жасалған өзгеріс қоймаға бірден түседі, серверден қайта сұралмайды */
function change(fn) { db.rev++; fn(); }
const newest = (a, b) => a.updated < b.updated ? 1 : -1;
const swap = (list, card, keep) => { const rest = (list || []).filter(c => c.id !== card.id); return keep ? [...rest, card].sort(newest) : rest; };
const putTest = (card, test) => change(() => {
  db.tests.set(card.id, { card, test: test || db.tests.get(card.id)?.test });
  if (!db.tests.get(card.id).test) db.tests.delete(card.id);
  if (db.mine) db.mine = swap(db.mine, card, true);
  if (db.list) db.list = swap(db.list, card, card.public === 'yes');
});
const dropTest = id => change(() => {
  db.tests.delete(id);
  for (const k of ['mine', 'list']) if (db[k]) db[k] = db[k].filter(c => c.id !== id);
  if (db.saves) db.saves = db.saves.filter(s => s.test !== id);
});
/** Тест басқа жерде өзгерген екен: келесі ашқанда жаңасын аламыз */
const staleTest = id => change(() => { db.tests.delete(id); db.at = Math.min(db.at, Date.now() - FRESH - 1); triedAt = 0; });
/** Эфир тарихын сервер жазды, бұл браузер оны әлі білмейді */
const staleAll = () => { db.at = triedAt = 0; };
const putSaved = (card, mode, more) => change(() => {
  if (!db.saves) return;
  const old = db.saves.find(s => s.test === card.id && s.mode === mode) || { best: 0, last: 0, games: 0 };
  db.saves = [{ ...old, card, test: card.id, mode, state: null, invalid: false, updated: new Date().toISOString(), ...more }, ...db.saves.filter(s => s !== old)];
});
const dropSaved = (id, mode) => change(() => { if (db.saves) db.saves = db.saves.filter(s => s.test !== id || s.mode !== mode); });
const putPast = game => change(() => { if (db.history) db.history = [{ place: 1, players: 1, fixed: '', at: new Date().toISOString(), ...game }, ...db.history].slice(0, 60); });

/* Бет ашық тұрса да, дерек бес минуттан артық ескірмейді. Ойын мен эфир кезінде және адам жоқта сұраныс кетпейді */
function keepFresh() {
  if (db.at && isStale() && !document.hidden && !stopGame && !document.body.classList.contains('playing') && Date.now() - actedAt < FRESH) refresh();
}
setInterval(keepFresh, 15000);
for (const n of ['pointerdown', 'keydown']) addEventListener(n, () => { actedAt = Date.now(); keepFresh(); }, { passive: true, capture: true });
document.addEventListener('visibilitychange', () => { if (!document.hidden) { actedAt = Date.now(); keepFresh(); } });
