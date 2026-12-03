import test from 'node:test';
import assert from 'node:assert/strict';
import {keepLabEdit,placeLabOrder,readLabOrder,resetLabEdit} from '../spatial/order-lab/operator.mjs';

function example(){
 const rows=new Map();let sequence=0;
 const source={getRandomValues:b=>{b.fill(++sequence);return b}};
 return {getItem:k=>rows.get(k)??null,setItem:(k,v)=>rows.set(k,v),removeItem:k=>rows.delete(k),source};
}
const a={name:'Мира',role:'Дизайнер',format:'profile',photo:'data:image/png;base64,QUJD'};
test('operator sees format, name and photo; draft never changes source or chosen format',()=>{
 const s=example(), id=placeLabOrder(s,null,a,s.source);
 assert.equal(readLabOrder(s,id).editor.photo,a.photo);
 keepLabEdit(s,id,{...a,name:'Мира Северова',format:'swipe'});
 assert.equal(readLabOrder(s,id).editor.name,'Мира Северова');
 assert.equal(readLabOrder(s,id).editor.format,'profile');
 assert.equal(readLabOrder(s,id).original.name,'Мира');
 resetLabEdit(s,id);
 assert.equal(readLabOrder(s,id).editor.name,'Мира');
});
test('same data reuse ID; changed data creates distinct order IDs and never mixes drafts',()=>{
 const s=example(), id=placeLabOrder(s,null,a,s.source);
 assert.equal(placeLabOrder(s,id,a,s.source),id);
 const second=placeLabOrder(s,id,{...a,format:'editorial',photo:''},s.source);
 assert.notEqual(id,second);
 keepLabEdit(s,id,{...a,name:'Мира Северова'});
 assert.equal(readLabOrder(s,second).editor.name,'Мира');
 assert.equal(readLabOrder(s,second).editor.photo,'');
 assert.equal(readLabOrder(s,second).original.format,'editorial');
});
test('missing test order cannot be opened, changed, or reset',()=>{
 const s=example(), id='TEST-000000000000000000000000';
 assert.equal(readLabOrder(s,id),null);
 assert.throws(()=>keepLabEdit(s,id,a));
 assert.throws(()=>resetLabEdit(s,id));
});
