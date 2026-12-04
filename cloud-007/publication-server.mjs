import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {makeApp} from './server.mjs';
import {pool,migrate} from '../cloud-006/db.mjs';
import {sessionUser,cookieToken} from '../cloud-006/auth.mjs';
import {HttpError} from '../cloud-006/service.mjs';
import {migratePublication,info,change,publicDesign} from './publication.mjs';
import {renderCard,vcard,ndef,qr} from './publication-render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
function send(res,status,data,type,extra={}){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer',...extra});res.end(data)}
function json(res,status,data){send(res,status,JSON.stringify(data),'application/json; charset=utf-8',{'Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'"})}
async function body(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw new HttpError(415,'JSON required');let chunks=[],size=0;for await(const chunk of req){size+=chunk.length;if(size>65536)throw new HttpError(413,'Payload too large');chunks.push(chunk)}try{return JSON.parse(Buffer.concat(chunks).toString('utf8'))}catch{throw new HttpError(400,'Invalid JSON')}}
export async function publicationApp(db,opts){const server=await makeApp(db,opts),origin=opts.origin,handler=server.listeners('request')[0],deskJS=(await read('./desk.js'))+'\n'+(await read('./publication-desk.js'));server.removeAllListeners('request');server.on('request',async(req,res)=>{try{
const url=new URL(req.url,'http://local'),path=url.pathname,method=req.method;
if(method==='GET'&&path==='/desk.js')return send(res,200,deskJS,'text/javascript; charset=utf-8');
let m=path.match(/^\/api\/orders\/(MDN-[0-9A-F]{24})\/publication$/);
if(m&&['GET','POST'].includes(method)){if(method==='POST'&&req.headers.origin!==origin)throw new HttpError(403,'Origin rejected');const u=await sessionUser(db,cookieToken(req));if(!u)throw new HttpError(401,'Authentication required');return json(res,200,method==='GET'?await info(db,u,m[1],origin):await change(db,u,m[1],await body(req),origin))}
m=path.match(/^\/c\/([A-Za-z0-9_-]{22})(?:\/(qr\.png|contact\.vcf|nfc\.ndef))?$/);
if(m&&method==='GET'){const row=await publicDesign(db,m[1]),link=origin+'/c/'+m[1],asset=m[2];if(asset==='qr.png')return send(res,200,await qr(link),'image/png',{'Content-Disposition':'attachment; filename="modenna-qr.png"'});if(asset==='contact.vcf')return send(res,200,vcard(row.design,link),'text/vcard; charset=utf-8',{'Content-Disposition':'attachment; filename="modenna.vcf"'});if(asset==='nfc.ndef')return send(res,200,ndef(link),'application/octet-stream',{'Content-Disposition':'attachment; filename="modenna.ndef"'});
return send(res,200,renderCard(row.design),'text/html; charset=utf-8',{'Content-Security-Policy':"sandbox allow-scripts allow-popups allow-popups-to-escape-sandbox allow-top-navigation-by-user-activation; default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",'X-Robots-Tag':'noindex, nofollow','Link':'<'+link+'/contact.vcf>; rel="alternate"; type="text/vcard"'})}
return handler(req,res)
}catch(e){if(!res.headersSent)json(res,e instanceof HttpError?e.status:500,{error:e instanceof HttpError?e.message:'Internal error'});else res.end();if(!(e instanceof HttpError))console.error('Publication request failed',e.name)}});return server}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const db=pool();await migrate(db);await migratePublication(db);const server=await publicationApp(db,{origin:process.env.PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL,secure:process.env.LOCAL_INSECURE!=='1'});server.requestTimeout=30000;server.listen(Number(process.env.PORT||3000),'0.0.0.0');for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(async()=>{await db.end();process.exit(0)}))}
