import {createServer} from 'node:http';
import {pathToFileURL} from 'node:url';
import {pool,migrate} from './db.mjs';
import {authenticate,cookieToken,sessionUser,revoke} from './auth.mjs';
import {HttpError,submit,list,getOrder,apply,getRevision} from './service.mjs';
const LIMIT=9*1024*1024;
async function body(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw new HttpError(415,'JSON required');let total=0,chunks=[];for await(const c of req){total+=c.length;if(total>LIMIT)throw new HttpError(413,'Payload too large');chunks.push(c)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw new HttpError(400,'Invalid JSON')}}
function response(res,status,data,extra={}){res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",...extra});res.end(JSON.stringify(data))}
export function app(db,{origin,secure=true}={}){if(!origin||new URL(origin).origin!==origin||(!secure&&!/^http:\/\/(127\.0\.0\.1|localhost)(:\d+)?$/.test(origin))||(secure&&!origin.startsWith('https://')))throw Error('Set exact HTTPS PUBLIC_ORIGIN');const attempts=new Map();let concurrent=0;const cookie=(token,age)=>'mdn_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(secure?'; Secure':'');
return createServer(async(req,res)=>{try{const url=new URL(req.url,'http://local'),path=url.pathname,method=req.method;if(method==='GET'&&path==='/health'){await db.query('SELECT 1');return response(res,200,{ok:true})}
if(method==='GET'&&path==='/')return response(res,200,{name:'Modenna Cloud Core',version:'006',health:'/health'});
if(!['GET','POST'].includes(method))throw new HttpError(405,'Method not allowed');if(method==='POST'&&req.headers.origin!==origin)throw new HttpError(403,'Origin rejected');
if(method==='POST'&&path==='/api/login'){const b=await body(req);const key=typeof b?.login==='string'?b.login.toLowerCase().slice(0,100):'invalid';const time=Date.now();for(const [k,v] of attempts)if(time-v.start>600000)attempts.delete(k);if(attempts.size>=5000&&!attempts.has(key))throw new HttpError(429,'Try later');const a=attempts.get(key)||{start:time,n:0};if(a.n>=10||concurrent>=4)throw new HttpError(429,'Try later');a.n++;attempts.set(key,a);let result;concurrent++;try{result=await authenticate(db,b?.login,b?.password)}finally{concurrent--}if(!result)throw new HttpError(401,'Invalid credentials');attempts.delete(key);return response(res,200,result.user,{'Set-Cookie':cookie(result.token,43200)})}
const token=cookieToken(req),u=await sessionUser(db,token);if(!u)throw new HttpError(401,'Authentication required');
if(method==='POST'&&path==='/api/logout'){await revoke(db,token);return response(res,200,{ok:true},{'Set-Cookie':cookie('',0)})}
if(method==='GET'&&path==='/api/me')return response(res,200,u);
if(path==='/api/orders'&&method==='GET')return response(res,200,await list(db,u));
if(path==='/api/orders'&&method==='POST'){const b=await body(req);return response(res,201,await submit(db,u,b?.brief,b?.requestKey))}
let m=path.match(/^\/api\/orders\/(MDN-[0-9A-F]{24})$/);if(m&&method==='GET')return response(res,200,await getOrder(db,u,m[1]));
m=path.match(/^\/api\/orders\/(MDN-[0-9A-F]{24})\/actions$/);if(m&&method==='POST')return response(res,200,await apply(db,u,m[1],await body(req)));
m=path.match(/^\/api\/orders\/(MDN-[0-9A-F]{24})\/revisions\/([1-9][0-9]*)$/);if(m&&method==='GET')return response(res,200,await getRevision(db,u,m[1],Number(m[2])));
throw new HttpError(404,'Not found')
}catch(e){if(!res.headersSent)response(res,e instanceof HttpError?e.status:500,{error:e instanceof HttpError?e.message:'Internal error'});else res.end();if(!(e instanceof HttpError))console.error('Cloud request failed',e.code||e.name)}})}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const db=pool();await migrate(db);const server=app(db,{origin:process.env.PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL,secure:process.env.LOCAL_INSECURE!=='1'});server.requestTimeout=30000;server.listen(Number(process.env.PORT||3000),'0.0.0.0');for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(async()=>{await db.end();process.exit(0)}))}
