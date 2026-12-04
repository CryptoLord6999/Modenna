import {performance} from 'node:perf_hooks';
import assert from 'node:assert/strict';
import {pool,migrate} from '../cloud-006/db.mjs';
import {migratePublication} from '../cloud-007/publication.mjs';
import {migrateDirector} from '../cloud-008/director.mjs';
import {directorApp} from '../cloud-008/server.mjs';
import {createUser} from '../cloud-006/auth.mjs';
const db=pool(),origin='http://127.0.0.1:8772';
await migrate(db);await migratePublication(db);await migrateDirector(db);
const login='auditperf'+Date.now(),password='ci-only-performance-password';
await createUser(db,login,password,'owner');
const server=await directorApp(db,{origin,secure:false});await new Promise(r=>server.listen(8772,'127.0.0.1',r));
try{
 const r=await fetch(origin+'/api/login',{method:'POST',headers:{Origin:origin,'Content-Type':'application/json'},body:JSON.stringify({login,password})});
 assert.equal(r.status,200);const cookie=r.headers.get('set-cookie').split(';')[0];await r.json();
 const day=new Date().toISOString().slice(0,10),path='/api/director/dashboard?from='+day+'&to='+day;
 const samples=[];let bytes=0;
 for(let batch=0;batch<6;batch++)await Promise.all(Array.from({length:5},async()=>{const t=performance.now(),res=await fetch(origin+path,{headers:{Cookie:cookie},signal:AbortSignal.timeout(10000)});assert.equal(res.status,200);const body=await res.text();assert.equal(JSON.parse(body).currency,'RUB');bytes+=Buffer.byteLength(body);samples.push(performance.now()-t)}));
 samples.sort((a,b)=>a-b);console.log(JSON.stringify({environment:'CI test database, loopback',requests:samples.length,concurrency:5,p50_ms:+samples[14].toFixed(2),p95_ms:+samples[28].toFixed(2),max_ms:+samples.at(-1).toFixed(2),response_bytes:bytes})); 
}finally{await new Promise(r=>server.close(r));await db.end()}
