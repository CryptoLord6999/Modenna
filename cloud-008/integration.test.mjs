import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {pool,migrate} from '../cloud-006/db.mjs';
import {createUser} from '../cloud-006/auth.mjs';
import {migratePublication} from '../cloud-007/publication.mjs';
import {migrateDirector} from './director.mjs';
import {directorApp} from './server.mjs';
const db=pool();
test('Director: authorization, real production counts, cash, MRR and immutable records',async()=>{
await migrate(db);await migratePublication(db);await migrateDirector(db);
const suffix=Date.now(),pw='director-ci-only-password',origin='http://127.0.0.1:8769';
for(const [n,r] of [['c','client'],['o','operator'],['d','owner']])await createUser(db,n+suffix,pw,r);
const server=await directorApp(db,{origin,secure:false});await new Promise(r=>server.listen(8769,'127.0.0.1',r));
async function req(path,data,cookie,override=origin){return fetch(origin+path,{method:data===undefined?'GET':'POST',headers:{Connection:'close',...(cookie?{Cookie:cookie}:{}),...(data===undefined?{}:{Origin:override,'Content-Type':'application/json'})},...(data===undefined?{}:{body:JSON.stringify(data)})})}
async function call(path,data,cookie,code=200){const r=await req(path,data,cookie),d=await r.json();assert.equal(r.status,code,JSON.stringify(d).slice(0,200));return d}
async function login(n){const r=await req('/api/login',{login:n+suffix,password:pw});assert.equal(r.status,200);return r.headers.get('set-cookie').split(';')[0]}
try{const c=await login('c'),o=await login('o'),d=await login('d'),day=new Date().toISOString().slice(0,10),path='/api/director/dashboard?from='+day+'&to='+day;
assert.equal((await req('/director')).status,401);assert.equal((await req('/director',undefined,o)).status,403);assert.equal((await req('/director',undefined,d)).status,200);
await call(path,undefined,c,403);await call(path,undefined,o,403);await call('/api/director/dashboard?from=2026-02-30&to=2026-03-01',undefined,d,400);
await call('/api/orders',{requestKey:'missing-brief'},c,400);
const before=await call(path,undefined,d),brief={template:'one',name:'Test',role:'Architect',photo:'',contacts:{phone:'',telegram:'',instagram:''},about:''};
const order=await call('/api/orders',{brief,requestKey:'director-'+suffix},c,201);
await call('/api/orders/'+order.id+'/actions',{action:'claim',expectedVersion:0,payload:{}},o);
const cash={id:randomUUID(),kind:'income',category:'setup',amount:590000,date:day,orderId:order.id,note:'Test receipt'};
await call('/api/director/cash',cash,c,403);assert.equal((await req('/api/director/cash',cash,d,'https://other.invalid')).status,403);
await call('/api/director/cash',cash,d,201);await call('/api/director/cash',cash,d,201);await call('/api/director/cash',{...cash,amount:1},d,409);
await call('/api/director/cash',{...cash,id:randomUUID(),kind:'expense',category:'production',amount:120000},d,201);
await call('/api/director/cash',{...cash,id:randomUUID(),amount:-10},d,400);
const sub={id:randomUUID(),orderId:order.id,status:'active',amount:29000};
await call('/api/director/subscription',sub,o,403);await call('/api/director/subscription',sub,d,201);await call('/api/director/subscription',sub,d,201);
let after=await call(path,undefined,d);assert.equal(after.totals.orders,before.totals.orders+1);assert.equal(after.totals.new_orders,before.totals.new_orders+1);assert.equal(after.operators.find(x=>x.login==='o'+suffix).open,1);
const sum=(v,k)=>v.finance.filter(x=>x.kind===k).reduce((s,x)=>s+Number(x.total),0);
assert.equal(sum(after,'income')-sum(before,'income'),590000);assert.equal(sum(after,'expense')-sum(before,'expense'),120000);assert.equal(after.subscriptions.find(x=>x.order_id===order.id).amount,'29000');
await call('/api/director/subscription',{...sub,id:randomUUID(),status:'paused',amount:29000},d,201);after=await call(path,undefined,d);assert.equal(after.subscriptions.find(x=>x.order_id===order.id).status,'paused');
await assert.rejects(db.query('DELETE FROM director_cash WHERE id=$1',[cash.id]),/Immutable/);
assert.equal((await req('/health')).status,200);
}finally{await new Promise(r=>server.close(r));await db.end()}
});
