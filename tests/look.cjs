'use strict';
// Every look a player can pick has its picture, and the shop prices on the site and on the server are the same.
const fs = require('node:fs'), vm = require('node:vm'), path = require('node:path'), assert = require('node:assert/strict');
const root = path.join(__dirname, '..'), read = f => fs.readFileSync(path.join(root, f), 'utf8'), has = f => fs.existsSync(path.join(root, 'assets', f + '.webp'));
const ctx = { window: {}, I18N: {}, console }; vm.createContext(ctx);
vm.runInContext(read('avatars.js') + '\nconst AVATARS = window.AVATARS, avaAt = id => AVATARS.findIndex(a => a[0] === id);\n' + read('look.js') + '\n' + read('quest.js').replace(/^async function[\s\S]*/m, '')
  + ';Object.assign(globalThis,{AVATARS,NO_HEAD,HATS,GLASSES,BACKS,FRAMES,TINTS,MARKS,avaFile,readLook,writeLook,cleanAva,itemPrice})', ctx);
const { AVATARS, NO_HEAD, HATS, GLASSES, BACKS, FRAMES, TINTS, MARKS } = ctx;
let n = 0;
for (const [id] of AVATARS) for (const h of [undefined, ...HATS.keys()]) for (const g of [undefined, ...GLASSES.keys()]) { const f = ctx.avaFile(id, { h, g }); assert(has(f), f); n++; }
for (const [i, b] of BACKS.entries()) if (i > 5) assert(has('look/b-' + b[0]), b[0]);
for (const f of FRAMES) if (f) assert(has('look/f-' + f[0]) && f[3] > .4 && f[3] < .8, f[0]);
for (const m of MARKS) assert(has(m[1]), m[0] + ' ' + m[1]);
for (const id of NO_HEAD) assert(AVATARS.some(a => a[0] === id), id);
const gs = read('apps-script/Code.gs'), list = k => JSON.parse(gs.match(new RegExp(`\\b${k} = (\\[[\\d, ]+\\])`))[1]);
const price = a => JSON.stringify(a.map(x => x ? x[2] : 0));
assert.equal(JSON.stringify(list('BACKS')), price(BACKS)); assert.equal(JSON.stringify(list('FRAMES')), price(FRAMES));
assert.equal(ctx.writeLook(ctx.readLook('g1h7m5b22f17')), 'g1h7m5b22f17');
assert.equal(ctx.writeLook(ctx.readLook('g9h15m11b15f0')), 'b15', 'numbers that no longer exist are dropped');
assert.equal(ctx.cleanAva('fox~g1h2<script>'), 'fox'); assert.equal(ctx.cleanAva('nobody~g1'), '');
console.log('Look tests passed:', n, 'pictures,', TINTS.length + 1, 'colours');
