'use strict';
// Rules of the live game (Arena) with a fake clock, and the one-request reward on the server.
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict'), crypto = require('node:crypto');
const read = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
let now = 0;
const ctx = { window: {}, I18N: {}, TextEncoder, TextDecoder, crypto: crypto.webcrypto, btoa, atob, console, performance: { now: () => now }, shuffle: a => [...a], optionOrder: q => q.options.map((_, i) => i), isTf: q => q.kind === 'tf', avaAt: id => id === 'fox' ? 0 : -1 };
vm.createContext(ctx);
vm.runInContext(read('live-net.js') + '\n' + read('live.js') + '\n;Object.assign(globalThis,{Arena,digits,spaced,stamp})', ctx);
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
  assert.equal(x.score, 500 + Math.round(500 * (1 - 3300 / 20000))); assert.equal(y.score, 0); assert.equal(x.place, 1); assert.equal(a.mine(y).up[0], x.name); assert.deepEqual(JSON.parse(JSON.stringify([x.log, y.log])), [[[0, 1]], [[0, -1]]]);
  clock.run(5000); assert.equal(a.ph, 'board'); a.pause(); clock.run(60000); assert.equal(a.ph, 'board'); a.pause(); clock.run(4500); assert.equal(a.ph, 'read');
  clock.run(3000); a.answer(x, { q: 1, o: 1, e: 100 }); a.answer(y, { q: 1, o: 0, e: 100 }); clock.run(450); assert.equal(a.ph, 'reveal', 'all answered, no waiting'); assert.equal(x.last.bonus, 100, 'second in a row'); assert.equal(x.last.speed, 500, 'under half a second is full speed');
  const copy = make().a; copy.revive(JSON.parse(JSON.stringify(a.dump()))); assert.equal(copy.players.get(1).score, x.score); assert.equal(copy.ph, 'board'); assert(copy.hold); copy.pause(); clock.run(3000); assert.equal(copy.ph, 'read');
  a.set({ auto: false }); clock.run(60000); assert.equal(a.ph, 'reveal'); a.forward(); assert.equal(a.ph, 'board'); a.set({ auto: true }); clock.run(3500); assert.equal(a.ph, 'read');
  a.finish(); assert.equal(seen.final, 1); assert.equal(a.view().top.length, 2); a.command('again'); assert.equal(a.ph, 'lobby'); a.start(); assert.equal(x.score, 0);
  const at = a.v; a.command('next', at); assert.equal(a.ph, 'read'); a.command('next', at); assert.equal(a.ph, 'read', 'a double click does not skip'); a.command('pause', a.v); assert(a.hold); a.command('pause', a.v);
  a.kick(y.no); assert.equal(join(a, 2), 'kicked'); a.left(x); a.players.delete(x.no); a.lock = true; assert.equal(typeof join(a, 1), 'object', 'a known player gets past the lock');
  a.command('constructor'); a.command('set', null); a.set({ sec: 7 }); assert.equal(a.opt.sec, 20);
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
assert.equal(pay({ game: 'v'.repeat(16), version: 'old', list: [['C', pass('C'), 1, 0, 0, '0:1']] }).saved, false, 'an edited test is not matched with old answers'); assert.equal(users.A.coins, 15, 'a repeated request pays once'); assert.equal(writes.length, 1, 'one write for everybody');
assert.deepEqual(JSON.parse(JSON.stringify(pay({ game: 'k'.repeat(16), list: [['C', pass('C', 3), 1]] }).given)), {}, 'old pass');
for (const c of 'abcdef') pay({ game: c.repeat(16), list: [['A', pass('A'), 1]] }); assert.equal(users.A.coins, 60, 'daily limit');
console.log('Live tests passed');
