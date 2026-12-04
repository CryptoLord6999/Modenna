import {readFile} from 'node:fs/promises';
import {issue,recover} from './recovery.mjs';
import {HttpError} from '../../cloud-006/service.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
export function applyAccess(html){const a='<footer>';if(html.split(a).length!==2)throw Error('Access anchor mismatch');return html.replace(a,'<footer><a href="/access">Восстановление доступа</a> · ')}
async function body(req){
 if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw new HttpError(415,'JSON required');
 let size=0,parts=[];for await(const chunk of req){size+=chunk.length;if(size>512)throw new HttpError(413,'Payload too large');parts.push(chunk)}
 try{const b=JSON.parse(Buffer.concat(parts).toString('utf8'));if(!b||Array.isArray(b)||typeof b!=='object')throw Error();return b}catch{throw new HttpError(400,'Invalid request')}
}
export async function accessRoutes(db,opts){
 const [html,js,css]=await Promise.all([read('./access.html'),read('./access.js'),read('./access.css')]);
 const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'self'",...(opts.secure?{'Strict-Transport-Security':'max-age=31536000'}:{})};
 function send(res,status,data,type='application/json; charset=utf-8',extra={}){res.writeHead(status,{...headers,'Content-Type':type,...extra});res.end(type.startsWith('application/json')?JSON.stringify(data):data)}
 return async(req,res,path)=>{
   const assets={'/access':[html,'text/html; charset=utf-8'],'/signature-access.js':[js,'text/javascript; charset=utf-8'],'/signature-access.css':[css,'text/css; charset=utf-8']};
   if(req.method==='GET'&&Object.hasOwn(assets,path)){send(res,200,...assets[path]);return true}
   if(!['/api/access/issue','/api/access/recover'].includes(path))return false;
   if(req.method!=='POST')throw new HttpError(405,'Method not allowed');
   if(req.headers.origin!==opts.origin)throw new HttpError(403,'Origin rejected');
   const b=await body(req);
   if(path.endsWith('/issue')){if(Object.keys(b).length)throw new HttpError(400,'Invalid request');send(res,200,await issue(db,req));return true}
   if(Object.keys(b).length!==1||!Object.hasOwn(b,'code'))throw new HttpError(400,'Invalid request');
   const token=await recover(db,req,b.code);
   send(res,200,{ok:true},undefined,{'Set-Cookie':'mdn_session='+token+'; Path=/; HttpOnly; SameSite=Strict; Max-Age=604800'+(opts.secure?'; Secure':'')});return true;
 };
}
