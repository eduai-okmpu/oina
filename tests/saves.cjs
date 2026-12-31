'use strict';
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const assert = require('node:assert/strict');

// Execute the actual Apps Script handlers, replacing spreadsheet I/O with an in-memory sheet.
function server() {
  const ctx = {}, rows = [];
  vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../apps-script/Code.gs'),'utf8'), ctx);
  return Object.assign(ctx, {
    locked_: fn => fn(), reward_: () => ({}), today_: () => '2026-12-31', names_: () => ({}), metas_: () => [],
    rows_: name => { assert.equal(name,'saves'); return rows; },
    sheet_: () => ({ getRange: row => ({ setValues: data => { rows[row-2]=data[0]; } }) }),
    append_: (name,row) => { assert.equal(name,'saves'); rows.push(row); }
  });
}
module.exports = server;
if (require.main === module) {
  const api=server(), u={id:'teacher'}, other={id:'guest'};
  const store=(mode,data,test='S-1')=>api.putSave_({mode,test,...data},u);
  const read=()=>api.saves_({},u).saves;
  const find=mode=>read().find(x=>x.mode===mode);
  const v='1', order=[2,0,3,1,4,5,6];
  const quiz={v,order,i:2,bad:[2],sec:20,score:733};
  store('quiz',{state:quiz});
  assert.equal(find('quiz').state.streak,0);
  assert.equal(api.saves_({},other).saves.length,0);
  assert.equal(store('quiz',{score:800}).games,1);
  assert.equal(store('quiz',{score:950}).record,true);
  assert.equal(store('quiz',{state:quiz}).games,2);
  store('quiz',{score:100});
  assert.equal(find('quiz').best,950);
  assert.equal(find('quiz').last,100);
  assert.equal(find('quiz').state,null);
  const pairs={v,order,r:1,bad:2};
  store('pairs',{state:pairs});
  assert.equal(find('pairs').state.r,1);
  const round={...pairs,left:[5,6],right:[6,5],matches:[[5,5]]};
  store('pairs',{state:round});
  assert.equal(find('pairs').state.matches[0][0],5);
  const race={v,order,pos:[1,0,0],goal:2,i:2,names:['А','Б','В']};
  store('race',{state:race});
  assert.equal(find('race').state.names[1],'Б');
  for (const [mode,data] of [
    ['race',{state:{...race,pos:[1,0,1]}}],
    ['pairs',{state:{...round,matches:[[5,5],[5,6]]}}],
    ['quiz',{state:{...quiz,order:[0,0]}}],
    ['quiz',{state:quiz,score:300}],['quiz',{}],['quiz',{score:-1}]
  ]) assert.throws(()=>store(mode,data),/bad_request/);
  api.rows_('saves')[0][6]='{broken';
  assert.equal(find('quiz').invalid,true);
  assert.equal(find('race').invalid,false);
  assert.equal(read().length,3);
  api.metas_=()=>[{id:'T',owner:u.id,updated:'2'}];
  assert.throws(()=>store('quiz',{state:quiz},'T'),/changed/);
  assert.throws(()=>store('quiz',{score:900,version:v},'T'),/changed/);
  assert.throws(()=>store('quiz',{score:900},'private'),/not_found/);
  console.log('Save tests passed');
}
