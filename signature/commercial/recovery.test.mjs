import {test} from 'node:test';
import assert from 'node:assert/strict';
import {randomBytes} from 'node:crypto';
import {pool} from '../../cloud-006/db.mjs';
import {digest} from '../../cloud-006/auth.mjs';
import {rate} from './recovery.mjs';
// Run after browser scenarios, on the same disposable CI DB.
test('recovery tokens are hashed, expired codes fail, issue and recovery limits persist',async()=>{
 const db=pool();
 try{
  const {rows}=await db.query('SELECT user_id,token_hash,expires_at FROM signature_recovery');
  assert.ok(rows.length>=8);
  assert.ok(rows.every(r=>/^[a-f0-9]{64}$/.test(r.token_hash)&&new Date(r.expires_at)>new Date()));
  const bucket='test:'+randomBytes(8).toString('hex');
  await rate(db,bucket,60,2);await rate(db,bucket,60,2);
  await assert.rejects(rate(db,bucket,60,2),e=>e.status===429);
  await db.query("UPDATE signature_rate SET window_start=now()-interval '61 seconds' WHERE bucket=$1",[bucket]);
  await rate(db,bucket,60,2);
  const {recover}=await import('./recovery.mjs');
  const code=randomBytes(32).toString('base64url'),u=rows[0].user_id;
  await db.query("UPDATE signature_recovery SET token_hash=$1,expires_at=now()-interval '1 second' WHERE user_id=$2",[digest(code),u]);
  await assert.rejects(recover(db,{headers:{}},code),e=>e.status===400);
  const next=randomBytes(32).toString('base64url');
  await db.query("UPDATE signature_recovery SET token_hash=$1,expires_at=now()+interval '1 day' WHERE user_id=$2",[digest(next),u]);
  const result=await Promise.allSettled([recover(db,{headers:{}},next),recover(db,{headers:{}},next)]);
  assert.equal(result.filter(x=>x.status==='fulfilled').length,1);
  assert.equal(result.filter(x=>x.status==='rejected'&&x.reason.status===400).length,1);
  assert.equal((await db.query('SELECT count(*)::int AS n FROM cloud_sessions WHERE user_id=$1',[u])).rows[0].n,1);
 }finally{await db.end()}
});
