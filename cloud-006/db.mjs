import pg from 'pg';
import {readFile} from 'node:fs/promises';
const {Pool}=pg;
export function pool(url=process.env.DATABASE_URL){if(!url)throw Error('DATABASE_URL required');return new Pool({connectionString:url,max:5,connectionTimeoutMillis:5000,idleTimeoutMillis:10000})}
export async function tx(p,fn){const c=await p.connect();try{await c.query('BEGIN');const r=await fn(c);await c.query('COMMIT');return r}catch(e){await c.query('ROLLBACK');throw e}finally{c.release()}}
export async function migrate(p){const sql=await readFile(new URL('./schema.sql',import.meta.url),'utf8');await tx(p,async c=>{await c.query('SELECT pg_advisory_xact_lock(6012026)');await c.query(sql)})}
