import {randomBytes,randomUUID,scrypt,timingSafeEqual,createHash} from 'node:crypto';
import {promisify} from 'node:util';
const derive=promisify(scrypt);
export const roles=['client','operator','owner'];
export const digest=v=>createHash('sha256').update(v).digest('hex');
export function loginName(v){if(typeof v!=='string'||!/^[a-zA-Z0-9._@+-]{3,100}$/.test(v))throw Error('Invalid login');return v.toLowerCase()}
export async function hashPassword(v){if(typeof v!=='string'||v.length<12||Buffer.byteLength(v)>256)throw Error('Password must be 12–256 bytes');const salt=randomBytes(16);return salt.toString('hex')+':'+(await derive(v,salt,64)).toString('hex')}
const dummy='00000000000000000000000000000000:'+('00'.repeat(64));
export async function verifyPassword(v,h=dummy){if(typeof v!=='string'||Buffer.byteLength(v)>256)return false;const [salt,key]=h.split(':');const a=await derive(v,Buffer.from(salt,'hex'),64);return timingSafeEqual(a,Buffer.from(key,'hex'))}
export async function createUser(db,login,password,role){if(!roles.includes(role))throw Error('Invalid role');const id=randomUUID();await db.query('INSERT INTO cloud_users(id,login,password_hash,role) VALUES($1,$2,$3,$4)',[id,loginName(login),await hashPassword(password),role]);return id}
export async function authenticate(db,login,password){let normalized;try{normalized=loginName(login)}catch{normalized='!invalid'}const {rows:[u]}=await db.query('SELECT id,login,role,password_hash,active FROM cloud_users WHERE login=$1',[normalized]);const valid=await verifyPassword(password,u?.password_hash);if(!u?.active||!valid)return null;const token=randomBytes(32).toString('hex');await db.query('DELETE FROM cloud_sessions WHERE expires_at<=now()');await db.query("INSERT INTO cloud_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '12 hours')",[digest(token),u.id]);return {token,user:{id:u.id,login:u.login,role:u.role}}}
export function cookieToken(req){const match=(req.headers.cookie||'').match(/(?:^|;\s*)mdn_session=([a-f0-9]{64})(?:;|$)/);return match?.[1]||null}
export async function sessionUser(db,token){if(!token)return null;const {rows:[u]}=await db.query('SELECT u.id,u.login,u.role FROM cloud_sessions s JOIN cloud_users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now() AND u.active',[digest(token)]);return u||null}
export async function revoke(db,token){if(token)await db.query('DELETE FROM cloud_sessions WHERE token_hash=$1',[digest(token)])}
