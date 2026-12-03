import test from 'node:test';
import assert from 'node:assert/strict';
import {saveTestOrder} from '../spatial/order-lab/handoff.mjs';
import {keepLabEdit,readLabOrder} from '../spatial/order-lab/operator.mjs';
import {swipeContext} from '../spatial/order-lab/swipe-context.mjs';
const id='TEST-222222222222222222222222';
const p='data:image/jpeg;base64,QUJD';
const specimen={name:'Эталон',role:'Демо',photo:'data:image/jpeg;base64,REVG',theme:'midnight',url:'example.com',ch1:'@someone',reviews:[{}],modules:['cover','about','book','reviews','contacts','qr']};
function set(format){
 const m=new Map(),storage={getItem:k=>m.get(k)??null,setItem:(k,v)=>m.set(k,v),removeItem:k=>m.delete(k)};
 saveTestOrder(storage,id,{name:'Ева Тестова',role:'Фотограф',about:'Пример',format,photo:p,tone:'forest'});
 return storage;
}
test('opens the actual order photo and colors; leaves original reference unchanged',()=>{
 const s=set('swipe');keepLabEdit(s,id,{name:'Ева Редакция',role:'Портреты',about:'Кадры',tone:'glass',photo:p});
 const c=swipeContext(s,id,specimen);
 assert.equal(c.originalCard.name,'Ева Тестова');
 assert.equal(c.originalCard.theme,'cedar');
 assert.equal(c.workingCard.name,'Ева Редакция');
 assert.equal(c.workingCard.theme,'atelier');
 assert.equal(c.workingCard.photo,p);
 assert.deepEqual(c.workingCard.modules,['cover','about','contacts']);
 assert.equal(c.workingCard.url,'');
 assert.deepEqual(c.workingCard.reviews,[]);
 assert.equal(specimen.ch1,'@someone');
});
test('editing through Mobile Studio preserves the original and syncs operator draft',()=>{
 const s=set('swipe'),c=swipeContext(s,id,specimen);
 c.keep({name:'Новая Ева',role:'Арт-фотограф'});
 const row=readLabOrder(s,id);
 assert.equal(row.original.name,'Ева Тестова');
 assert.equal(row.editor.name,'Новая Ева');
 assert.equal(row.editor.photo,p);
 c.reset();
 assert.equal(readLabOrder(s,id).editor.name,'Ева Тестова');
});
test('unknown and non-swipe orders never fall back to another work item',()=>{
 assert.equal(swipeContext(set('editorial'),id,specimen),null);
 assert.equal(swipeContext(set('profile'),id,specimen),null);
 assert.equal(swipeContext(set('swipe'),'TEST-000000000000000000000000',specimen),null);
});
