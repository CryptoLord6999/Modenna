import test from 'node:test';
import assert from 'node:assert/strict';
import {formats, saveTestOrder, openTestOrder, newTestId} from '../spatial/order-lab/handoff.mjs';

const photo = 'data:image/jpeg;base64,QUJD';
const id = 'TEST-00000000000000000000000A';
const id2 = 'TEST-00000000000000000000000B';
const draft = {name:' Анна Северова ', role:'Фотограф', about:'Пример', photo, tone:'forest'};
function storage() {
  const map=new Map();
  return {map, getItem:k=>map.get(k)??null,setItem:(k,v)=>map.set(k,v)};
}
for (const format of formats) test('retains the chosen format: '+format,()=>{
  const s=storage();
  saveTestOrder(s,id,{...draft,format});
  const result=openTestOrder(s,id);
  assert.deepEqual(result,{schema:1,id,...draft,name:'Анна Северова',format});
  assert.equal(openTestOrder(s,id).photo, photo);
});
test('orders do not mix',()=>{
  const s=storage();
  saveTestOrder(s,id,{...draft,format:'swipe'});
  saveTestOrder(s,id2,{...draft,format:'profile',name:'Олег',photo:''});
  assert.equal(openTestOrder(s,id).name,'Анна Северова');
  assert.equal(openTestOrder(s,id2).name,'Олег');
  assert.equal(openTestOrder(s,id2).photo,'');
  assert.equal(openTestOrder(storage(),id),null);
});
test('repeat is idempotent and cannot overwrite a different order',()=>{
  const s=storage(), row={...draft,format:'editorial'};
  assert.equal(saveTestOrder(s,id,row),id);
  assert.equal(saveTestOrder(s,id,row),id);
  assert.throws(()=>saveTestOrder(s,id,{...row,format:'profile'}));
  assert.equal(s.map.size,1);
});
test('unknown format, wrong ID, oversized photo, and SVG fail closed',()=>{
  const s=storage();
  assert.throws(()=>saveTestOrder(s,id,{...draft,format:'unknown'}));
  assert.throws(()=>saveTestOrder(s,'modenna.fitting.v1',{...draft,format:'swipe'}));
  assert.throws(()=>saveTestOrder(s,id,{...draft,format:'swipe',photo:'data:image/svg+xml;base64,QUJD'}));
  assert.throws(()=>saveTestOrder(s,id,{...draft,format:'profile',photo:'data:image/jpeg;base64,'+'A'.repeat(1000000)}));
  assert.equal(s.map.size,0);
});
test('corrupt and mismatched records never display',()=>{
  const s=storage();
  saveTestOrder(s,id,{...draft,format:'swipe'});
  const [k,v]=[...s.map.entries()][0];
  s.map.set(k,v.replace(id,id2));
  assert.equal(openTestOrder(s,id),null);
  s.map.set(k,'{ broken');
  assert.equal(openTestOrder(s,id),null);
});
test('IDs are confined to the test namespace',()=>{
  assert.equal(newTestId({getRandomValues:b=>b.fill(255)}),'TEST-FFFFFFFFFFFFFFFFFFFFFFFF');
});
