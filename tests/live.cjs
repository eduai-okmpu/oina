'use strict';
// Rules of the live game (Arena) with a fake clock, and the one-request reward on the server.
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let now = 0;
const ctx = { window: {}, I18N: {}, TextEncoder, TextDecoder, crypto: crypto.webcrypto, btoa, atob, console, performance: { now: () => now }, shuffle: a => [...a], avaAt: id => id === 'fox' ? 0 : -1, h: () => ({}), s: () => ({}), t: k => k, localStorage: { getItem: () => null, setItem() {} } };
vm.createContext(ctx);
vm.runInContext(['avatars.js', 'art.js', 'look.js', 'kinds.js', 'cross.js', 'live-net.js', 'live.js'].map(read).join('\n') + '\n;Object.assign(globalThis,{Arena,digits,spaced,stamp,pose,judge,solution,rude,LIVE_SEC})', ctx);
const clock = { jobs: new Map(), id: 0, after(ms, fn) { this.jobs.set(++this.id, [now + ms, fn]); return this.id; }, clear(k) { this.jobs.delete(k); },
  run(ms) { const to = now + ms; for (;;) { const e = [...this.jobs].filter(([, j]) => j[0] <= to).sort((a, b) => a[1][0] - b[1][0])[0]; if (!e) break; this.jobs.delete(e[0]); now = Math.max(now, e[1][0]); e[1][1](); } now = to; } };
const make = (n = 4, opt = {}) => {
  const seen = { cast: 0, final: 0 };
  const a = new ctx.Arena({ title: 'T', questions: Array.from({ length: n }, (_, i) => ({ text: 'Q' + i, options: ['a', 'b', 'c'], correct: 1, explanation: '' })), opt: { sec: 20, auto: true, mix: false, ...opt }, clock, cap: 3,
    out: { cast() { seen.cast++; }, me() {}, extra() {}, save() {}, final() { seen.final++; } } });
  return { a, seen };
};
const join = (a, k, more) => a.join({ s: 'secret-secret-0' + k, name: 'P' + k, ava: 'fox', ...more });
{
  const { a, seen } = make();
  const x = join(a, 1), y = join(a, 2, { name: 'P1' });
  assert.equal(y.name, 'P1 2'); assert.equal(join(a, 1).no, x.no);
  assert.equal(a.join({ s: 'short', name: 'Z' }), 'net'); join(a, 3); assert.equal(join(a, 4), 'full');
  a.left(a.players.get(3)); assert.equal(a.players.size, 3, 'a silent player keeps the seat'); a.left(a.players.get(3), true); assert.equal(a.players.size, 2, 'leaving frees it');
  a.lock = true; assert.equal(join(a, 5), 'locked');
  a.forward(); assert.equal(a.ph, 'count'); clock.run(3000); assert.equal(a.ph, 'read'); assert(!JSON.stringify(a.view()).includes('options') && !a.view().q.o, 'answers appear only after reading');
  clock.run(3000); assert.equal(a.ph, 'ask'); assert.deepEqual(JSON.parse(JSON.stringify(a.view(true).q.o)), ['', '', '']);
  const v = JSON.stringify(a.view()); assert(!v.includes('key') && !v.includes('correct'), 'answer is not sent before the reveal');
  assert(!('ok' in a.mine(x)));
  clock.run(4000); a.answer(x, { q: 0, o: 1, e: 0 });
  a.answer(x, { q: 0, o: 2, e: 0 }); assert.equal(x.last.o, 1, 'second answer ignored');
  assert.equal(x.last.e, 3300, 'client time cannot be earlier than 0.7 s before arrival');
  a.answer(y, { q: 1, o: 1 }); a.answer(y, { q: 0, o: 9 }); assert.equal(y.last, null);
  clock.run(16000); assert.equal(a.ph, 'ask'); clock.run(700); assert.equal(a.ph, 'reveal');
  assert.equal(x.score, 500 + Math.round(500 * (1 - 3300 / 20000))); assert.equal(y.score, 0); assert.equal(x.place, 1); assert.equal(a.mine(y).up[0], x.name); assert.deepEqual(JSON.parse(JSON.stringify([x.log, y.log])), [[[0, '1']], [[0, '-1']]]);
  clock.run(5000); assert.equal(a.ph, 'board'); a.pause(); clock.run(60000); assert.equal(a.ph, 'board'); a.pause(); clock.run(4500); assert.equal(a.ph, 'read');
  clock.run(3000); a.answer(x, { q: 1, o: 1, e: 100 }); a.answer(y, { q: 1, o: 0, e: 100 }); clock.run(450); assert.equal(a.ph, 'reveal', 'all answered, no waiting'); assert.equal(x.last.bonus, 100, 'second in a row'); assert.equal(x.last.speed, 500, 'under half a second is full speed');
  const copy = make().a; copy.revive(JSON.parse(JSON.stringify(a.dump()))); assert.equal(copy.players.get(1).score, x.score); assert.equal(copy.ph, 'board'); assert(copy.hold); copy.pause(); clock.run(3000); assert.equal(copy.ph, 'read');
  a.set({ auto: false }); clock.run(60000); assert.equal(a.ph, 'reveal'); a.forward(); assert.equal(a.ph, 'board'); a.set({ auto: true }); clock.run(3500); assert.equal(a.ph, 'read');
  a.finish(); assert.equal(seen.final, 1); assert.equal(a.view().top.length, 2); a.command('again'); assert.equal(a.ph, 'lobby'); a.start(); assert.equal(x.score, 0);
  const at = a.v; a.command('next', at); assert.equal(a.ph, 'read'); a.command('next', at); assert.equal(a.ph, 'read', 'a double click does not skip'); a.command('pause', a.v); assert(a.hold); a.command('pause', a.v);
  a.kick(y.no); assert.equal(join(a, 2), 'kicked'); a.left(x); a.players.delete(x.no); a.lock = true; assert.equal(typeof join(a, 1), 'object', 'a known player gets past the lock');
  a.command('constructor'); a.command('set', null); a.set({ sec: 7 }); assert.equal(a.opt.sec, 20);
}
// new kinds, teams, boosts, polls, hard round
{
  const plain = x => JSON.parse(JSON.stringify(x));
  const go = (questions, opt = {}, cap = 9) => { const seen = { final: 0 }; const a = new ctx.Arena({ title: 'T', questions, opt: { sec: 20, auto: true, mix: false, ...opt }, clock, cap, out: { cast() {}, me() {}, extra() {}, save() {}, final() { seen.final++; } } }); return { a, seen }; };
  const opened = a => { for (let k = 0; k < 40 && a.ph !== 'ask'; k++) clock.run(500); assert.equal(a.ph, 'ask'); };
  const multi = { kind: 'multi', text: 'M', options: ['a', 'b', 'c', 'd'], correct: [0, 2], explanation: '' }, poll = { kind: 'poll', text: 'P', options: ['x', 'y'], explanation: '' };
  const order = { kind: 'order', text: 'O', options: ['1', '2', '3'], explanation: '' }, type = { kind: 'type', text: 'T ___', answers: ['Астана'], explanation: '' };
  const sort = { kind: 'sort', text: 'S', groups: [{ name: 'A', items: ['1', '2'] }, { name: 'B', items: ['3', '4'] }], explanation: '' }, cross = { kind: 'cross', text: 'C', words: [{ w: 'атом', c: '1' }, { w: 'ток', c: '2' }], explanation: '' };
  const { a } = go([multi, poll, type, sort, cross]), x = join(a, 1), y = join(a, 2);
  a.forward(); opened(a);
  for (const secret of ['correct', 'keys', 'answers', 'mix']) assert(!JSON.stringify(a.view()).includes('"' + secret), secret + ' leaks before the reveal');
  a.answer(x, { q: 0, o: [0, 2], e: 100 }); a.answer(y, { q: 0, o: [0], e: 100 }); clock.run(500);
  assert.equal(x.last.f, 1); assert.equal(y.last.f, .5); assert.equal(y.last.add, 250, 'half of a many-answers question'); assert.equal(y.streak, 0);
  const s0 = [x.score, y.score, x.streak]; opened(a); assert.equal(a.P.kind, 'poll'); a.answer(x, { q: 1, o: 1 }); a.answer(y, { q: 1, o: 0 }); clock.run(500); assert.deepEqual([x.score, y.score, x.streak], s0, 'a poll changes nothing'); assert.equal(x.last.f, null);
  opened(a); a.answer(x, { q: 2, o: ' астана ' }); a.answer(y, { q: 2, o: { bad: 1 } }); assert.equal(y.last, null, 'garbage is refused'); a.answer(y, { q: 2, o: 'Алматы' }); clock.run(500); assert(x.last.ok && !y.last.ok);
  opened(a); const to = plain(a.sol.to); a.answer(x, { q: 3, o: to }); a.answer(y, { q: 3, o: to.map(g => 1 - g) }); clock.run(500); assert.equal(x.last.f, 1); assert.equal(y.last.f, 0);
  opened(a); a.answer(x, { q: 4, o: plain(a.sol.words) }); a.answer(y, { q: 4, o: ['', 'ток'].slice(0, a.P.c.w.length) }); clock.run(500); assert.equal(x.last.f, 1);
  assert.equal(x.right, 4); assert.equal(a.asked, 4, 'polls are not counted');
  const t = go([order, order, order, order], { teams: 2, power: true, hard: true, sec: 0, names: true });
  const ps = [1, 2, 3, 4].map(k => join(t.a, k)); assert.deepEqual(ps.map(p => p.team).sort(), [0, 0, 1, 1], 'teams are even');
  assert.equal(join(t.a, 5, { name: 'сука' }).renamed, 1); t.a.forward(); opened(t.a); assert.equal(t.a.sec, 0); clock.run(600000); assert.equal(t.a.ph, 'ask', 'no timer: waits for the answers');
  const five = [...t.a.players.values()], right = plain(t.a.sol.seq); five.forEach((p, k) => { if (k === 0) t.a.boost(p, 'dbl'); t.a.answer(p, { q: 0, o: k < 1 ? right : [...right].reverse() }); }); clock.run(500);
  assert.equal(five[0].last.add, 2000, 'double points'); assert.equal(five[0].pow.dbl, 0); assert.equal(t.a.teams()[0][0], five[0].team);
  for (let k = 1; k < 4; k++) { opened(t.a); const r = plain(t.a.sol.seq); five.forEach(p => t.a.answer(p, { q: k, o: r })); clock.run(500); }
  opened(t.a); assert.equal(t.a.order.length, 5, 'the hardest question comes back'); assert.equal(t.a.order[4], 0); const before = five[1].log.length, r = plain(t.a.sol.seq); five.forEach(p => t.a.answer(p, { q: 4, o: r })); clock.run(500); assert.equal(five[1].log.length, before, 'the extra round is not logged'); assert.equal(five[1].last.add, Math.round((1000 + five[1].last.bonus) / 2)); clock.run(60000); assert.equal(t.a.ph, 'final'); assert.equal(t.seen.final, 1); assert.equal(five[0].right, 4);
  const b = go([{ text: 'Q', options: ['a', 'b', 'c', 'd'], correct: 2, explanation: '' }], { power: true }), p = join(b.a, 1); b.a.forward(); opened(b.a); b.a.boost(p, 'half'); assert.equal(p.cut.length, 2); assert(!p.cut.includes(b.a.sol.key)); b.a.answer(p, { q: 0, o: p.cut[0] }); assert.equal(p.last, null, 'a removed option cannot be chosen'); b.a.boost(p, 'half'); assert.equal(p.cut.length, 2);
  const bank = go(Array.from({ length: 50 }, (_, i) => ({ text: 'Q' + i, options: ['a', 'b'], correct: 0, explanation: '' })), { draw: 12 }); join(bank.a, 1); bank.a.start(); assert.equal(bank.a.order.length, 12); assert.equal(new Set(bank.a.order).size, 12);
  for (const n of ['сука', 'С у к а', 'cyka', 'пидор', 'блять', 'fuck', 'f.u.c.k', 'боқ']) assert(ctx.rude(n), n + ' passes the filter');
  for (const n of ['Айгүл', 'Бекзат', 'Асхат', 'Ерлан', 'Сұлтан', 'Сейткали', 'Алихан', 'Мадина', 'Class 9B', 'Хуан', 'Көтібар', 'Шотаман', 'Дошымжан', 'Амангелді', 'Боқай', 'Анальгин', 'Педагог', 'Scunthorpe', 'Шешенбай', 'Жанамин', 'Аминa']) assert(!ctx.rude(n), n + ' is blocked by mistake');
}
assert.match(ctx.digits(6), /^[1-9]\d{5}$/); assert.equal(ctx.spaced('12345678'), '1234 5678');

// server
const gs = {}; vm.runInNewContext(read('apps-script/Code.gs'), gs);
const day = d => new Date(d).toISOString().slice(0, 10), users = {}, cache = {}, writes = [], past = [];
const add = id => users[id] = { id, coins: 0, avatar: '', owned: [], earned: '', row: 2 + Object.keys(users).length };
Object.assign(gs, { locked_: f => f(), users_: () => Object.values(users), sheet_: () => ({ getLastRow: () => 5, getRange: (r, c, n) => { const o = { getDisplayValues: () => Array.from({ length: n }, () => ['', '', '', '']), setNumberFormat: () => o, setValues: v => { writes.push(v); } }; return o; } }), SpreadsheetApp: { flush() {} }, snap_: () => 'T-1@v', appendAll_: (n, rows) => { past.push(...rows); }, metas_: () => [{ id: 'T-1', owner: 'H', public: 'no', questions: 5 }, { id: 'T-2', owner: 'X', public: 'no', questions: 5 }], dayOf_: day, hmac_: s => crypto.createHash('sha256').update(s).digest('base64url'),
  CacheService: { getScriptCache: () => ({ get: k => cache[k] ?? null, put: (k, v) => { cache[k] = v; } }) } });
['H', 'A', 'B', 'C', 'D'].forEach(add); users.D.blocked = true;
const pass = (id, back = 0) => gs.pass_(id, day(Date.now() - back * 864e5));
const pay = (o, me = users.H) => gs.liveReward_({ game: 'g'.repeat(16), test: 'T-1', players: 6, list: [], ...o }, me);
assert.throws(() => pay({ players: 0 }), /few_players/); assert.throws(() => pay({ test: 'T-2' }), /not_found/); assert.throws(() => pay({ game: 'x' }), /bad_request/);
const list = [['H', pass('H'), 1, 900, 1, '0:1,1:-1'], ['A', pass('A'), 2], ['B', pass('B', 1), 3], ['C', pass('A'), 4], ['D', pass('D'), 5], ['A', pass('A'), 6], ['zz', 'x', 7], null];
const r = pay({ list }).given;
assert.deepEqual(JSON.parse(JSON.stringify(r)), { H: [0, 0], A: [15, 15], B: [12, 12] });
assert.equal(past.length, 1, 'only valid answers go to the history'); assert.equal(past[0][11], '0:1,1:-1');
assert.deepEqual(JSON.parse(JSON.stringify(pay({ list }).given)), { H: [0, 0], A: [15, 15], B: [12, 12] }); assert.equal(past.length, 1);
assert.deepEqual(JSON.parse(JSON.stringify(pay({ game: 's'.repeat(16), players: 2, list: [['C', pass('C'), 1, 500, 1, '0:1']] }).given)), { C: [0, 0] }, 'a small game pays nothing'); assert.equal(past.length, 2, 'but is remembered');
assert.equal(pay({ game: 'v'.repeat(16), version: 'old', list: [['C', pass('C'), 1, 0, 0, '0:1']] }).saved, false, 'an edited test is not matched with old answers'); assert.equal(users.A.coins, 15, 'a repeated request pays once'); assert.equal(writes.length, 2, 'one write for a whole game'); assert.match(users.C.days, /^1\|1\|\d{4}-\d\d-\d\d\|0\|1$/, 'a small game still keeps the streak');
assert.deepEqual(JSON.parse(JSON.stringify(pay({ game: 'k'.repeat(16), list: [['C', pass('C', 3), 1]] }).given)), {}, 'old pass');
for (const c of 'abcdef') pay({ game: c.repeat(16), list: [['A', pass('A'), 1]] }); assert.equal(users.A.coins, 60, 'daily limit');
console.log('Live tests passed');
