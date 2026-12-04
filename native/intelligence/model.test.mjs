import assert from 'node:assert/strict';
import {test} from 'node:test';
import {summarize,clientSnapshot} from '../shell/intelligence-model.js';
const formats=[['contact','Контактный лист'],['original','Изначальная'],['poster','Афиша'],['winter','Зимний свет'],['light','Линия света'],['one','Три контакта']];
const initial=[{id:'DEMO-001',name:'Анна',role:'Архитектор',format:'contact'},{id:'DEMO-002',name:'Лев',role:'Фотограф',format:'poster'},{id:'DEMO-003',name:'Мария',role:'Дизайнер',format:'one'}];
const changed=o=>JSON.stringify(o)!==JSON.stringify(initial.find(x=>x.id===o.id));
test('derived metrics reconcile and do not mutate inputs',()=>{
 const orders=structuredClone(initial),m=summarize(orders,changed,formats);
 assert.equal(m.total,3);assert.equal(m.edited,0);assert.equal(m.untouched,3);
 assert.deepEqual(m.distribution.map(x=>x.count),[1,0,1,0,0,1]);
 orders[1].format='contact';orders[1].name='Новое имя';
 const snapshot=JSON.stringify(orders),next=summarize(orders,changed,formats);
 assert.equal(next.edited,1);assert.equal(next.untouched,2);
 assert.deepEqual(next.distribution.map(x=>x.count),[2,0,0,0,0,1]);
 assert.equal(next.distribution.reduce((a,x)=>a+x.count,0),next.total);
 const c=clientSnapshot(orders[1],changed,formats);assert.equal(c.name,'Новое имя');assert.equal(c.format,'Контактный лист');assert.equal(c.draftChanged,true);assert.equal(c.stage,'Примерка');
 assert.equal(JSON.stringify(orders),snapshot);
});
test('empty aggregate and client fallbacks',()=>{
 const m=summarize([],()=>false,formats);assert.equal(m.total,0);assert.equal(m.edited,0);assert.equal(m.untouched,0);assert.ok(m.distribution.every(x=>x.count===0));
 const c=clientSnapshot({id:'DEMO-001',name:'',role:'',format:'one'},()=>true,formats);assert.equal(c.name,'Без имени');assert.equal(c.role,'Профессия');
});
