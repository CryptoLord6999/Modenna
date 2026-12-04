import {randomBytes} from 'node:crypto';
import {tx} from '../../cloud-006/db.mjs';
import {digest,cookieToken,sessionUser} from '../../cloud-006/auth.mjs';
import {HttpError} from '../../cloud-006/service.mjs';
const fail=(s,m)=>{throw new HttpError(s,m)};
export async function migrateRecovery(db){await tx(db,async c=>{await c.query('SELECT pg_advisory_xact_lock(1092026)');await c.query(`
CREATE TABLE IF NOT EXISTS signature_recovery (user_id uuid PRIMARY KEY REFERENCES pilot_guests(user_id), token_hash text UNIQUE NOT NULL, expires_at timestamptz NOT NULL);
CREATE TABLE IF NOT EXISTS signature_rate (bucket text PRIMARY KEY, window_start timestamptz NOT NULL, hits integer NOT NULL CHECK(hits>0));
`)})}
export async function rate(db,bucket,seconds,limit){
 const {rows:[r]}=await db.query(`INSERT INTO signature_rate(bucket,window_start,hits) VALUES($1,clock_timestamp(),1) ON CONFLICT(bucket) DO UPDATE SET hits=CASE WHEN signature_rate.window_start<=clock_timestamp()-$2::int*interval '1 second' THEN 1 ELSE least(signature_rate.hits+1,$3::int+1) END,window_start=CASE WHEN signature_rate.window_start<=clock_timestamp()-$2::int*interval '1 second' THEN clock_timestamp() ELSE signature_rate.window_start END RETURNING hits`,[bucket,seconds,limit]);
 if(r.hits>limit)fail(429,'Попробуйте позже');
}
async function guestLock(c,id){const {rows:[r]}=await c.query("SELECT u.id FROM cloud_users u JOIN pilot_guests g ON g.user_id=u.id WHERE u.id=$1 AND u.active AND u.role='client' FOR UPDATE OF u",[id]);if(!r)fail(403,'Только гостевой клиент')}
export async function issue(db,req){
 const token=cookieToken(req),u=await sessionUser(db,token);
 if(!u)fail(401,'Откройте кабинет');
 if(u.role!=='client')fail(403,'Только гостевой клиент');
 await tx(db,c=>guestLock(c,u.id));
 await rate(db,'issue:'+u.id,3600,5);
 return tx(db,async c=>{
   await guestLock(c,u.id);
   if(!(await sessionUser(c,token)))fail(401,'Откройте кабинет');
   const code=randomBytes(32).toString('base64url');
   await c.query("INSERT INTO signature_recovery(user_id,token_hash,expires_at) VALUES($1,$2,now()+interval '90 days') ON CONFLICT(user_id) DO UPDATE SET token_hash=EXCLUDED.token_hash,expires_at=EXCLUDED.expires_at",[u.id,digest(code)]);
   return {code,expiresDays:90};
 });
}
export async function recover(db,req,code){
 await rate(db,'recover',60,60);
 if(await sessionUser(db,cookieToken(req)))fail(409,'Сначала выйдите из текущего кабинета');
 if(typeof code!=='string'||!/^[A-Za-z0-9_-]{43}$/.test(code))fail(400,'Код недействителен или истёк');
 const hash=digest(code);
 return tx(db,async c=>{
   const {rows:[r]}=await c.query('SELECT user_id FROM signature_recovery WHERE token_hash=$1 AND expires_at>now()',[hash]);
   if(!r)fail(400,'Код недействителен или истёк');
   await guestLock(c,r.user_id);
   const used=await c.query('DELETE FROM signature_recovery WHERE user_id=$1 AND token_hash=$2 AND expires_at>now() RETURNING user_id',[r.user_id,hash]);
   if(!used.rowCount)fail(400,'Код недействителен или истёк');
   const token=randomBytes(32).toString('hex');
   await c.query('DELETE FROM cloud_sessions WHERE user_id=$1',[r.user_id]);
   await c.query("INSERT INTO cloud_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",[digest(token),r.user_id]);
   return token;
 });
}
