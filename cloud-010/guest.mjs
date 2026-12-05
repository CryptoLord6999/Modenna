import {readFile} from 'node:fs/promises';
import {randomBytes,randomUUID} from 'node:crypto';
import {tx} from '../cloud-006/db.mjs';
import {digest,cookieToken,sessionUser,hashPassword} from '../cloud-006/auth.mjs';
import {HttpError} from '../cloud-006/service.mjs';
import {directorApp} from '../cloud-008/server.mjs';
import {renderGallery} from '../signature/gallery/render.mjs';
import {renderSmart} from '../signature/smart/render.mjs';
import {commandRoutes} from '../signature/command/render.mjs';
import {clientService} from '../signature/executive/service.mjs';
import {accessRoutes} from '../signature/commercial/routes.mjs';
import {rate} from '../signature/commercial/recovery.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const age=604800,cap=100;
export async function migrateGuests(db){await tx(db,async c=>{await c.query('SELECT pg_advisory_xact_lock(10102027)');await c.query('CREATE TABLE IF NOT EXISTS pilot_guests (user_id uuid PRIMARY KEY REFERENCES cloud_users(id), created_at timestamptz NOT NULL DEFAULT now())')})}
const json=(res,status,data,extra={})=>{res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",'Referrer-Policy':'no-referrer',...extra});res.end(JSON.stringify(data))};
async function emptyBody(req){if(!/^application\/json(?:\s*;|$)/i.test(req.headers['content-type']||''))throw new HttpError(415,'JSON required');let size=0,chunks=[];for await(const chunk of req){size+=chunk.length;if(size>256)throw new HttpError(413,'Payload too large');chunks.push(chunk)}try{const b=JSON.parse(Buffer.concat(chunks).toString());if(!b||Array.isArray(b)||typeof b!=='object'||Object.keys(b).length)throw Error()}catch{throw new HttpError(400,'Invalid request')}}
export async function guestApp(db,opts){
const server=await directorApp(db,{...opts,signatureAtelier:true,signatureExecutive:true}),handler=server.listeners('request')[0];
let page=await read('../spatial/client-004/index.html');
page=page.replaceAll('Демонстрационная версия оформления: заявка сохраняется только в этой вкладке. Оплата и отправка оператору не выполняются.','Тестовая заявка отправляется оператору без регистрации. Доступ к заказам на этом устройстве сохраняется 7 дней. Не вводите реальные персональные данные.').replaceAll('Сохранить тестовую заявку','Отправить заявку').replaceAll('Тестовая заявка сохранена','Заявка принята').replaceAll('Содержимое сохранено в текущей вкладке; оператор пока не уведомлён.','Заявка сохранена на сервере. Откройте «Мои заказы» в этом браузере.').replaceAll('Данные примерки не отправляются на сервер.','Данные примерки передаются серверу только при оформлении заявки.').replaceAll('Заявка не отправлена на сервер','Заявка сохранена на сервере');
page=page.replace('</header>','<a href="/desk">Мои заказы</a></header>');
const a=page.indexOf("by('order-form').onsubmit="),b=page.indexOf("by('receipt-download').onclick=",a);if(a<0||b<0)throw Error('Guest client adapter mismatch');
page=page.slice(0,a)+(await read('./guest-client.js'))+'\n'+page.slice(b);
const restore=page.indexOf('try{const id=sessionStorage.getItem(receiptKey)');if(restore<0)throw Error('Guest restore adapter mismatch');page=page.slice(0,restore)+'render();\n</script></body></html>';
page=await renderGallery(page);
page=await renderSmart(page);
// Opt-in Union Client presentation only; default guest page is unchanged.
if(opts.unionClientDecorator!==undefined){if(typeof opts.unionClientDecorator!=='function')throw Error('Invalid Union Client decorator');page=await opts.unionClientDecorator(page)}
const command=await commandRoutes({commercial:!!opts.signatureCommercial,unionCommand:opts.unionCommand,unionLive:opts.unionLive});
const access=opts.signatureCommercial?await accessRoutes(db,opts):null;
const csp="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; font-src data:; img-src data: blob:; frame-src 'self' about:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
let concurrent=0;
server.removeAllListeners('request');server.on('request',async(req,res)=>{try{
const path=new URL(req.url,'http://local').pathname;
if(access&&await access(req,res,path))return;
if(command(req,res,path))return;
if(req.method==='GET'&&path.startsWith('/api/client/service/'))return json(res,200,await clientService(db,await sessionUser(db,cookieToken(req)),path.slice('/api/client/service/'.length)));
if(req.method==='GET'&&(path==='/'||path==='/client')){res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});return res.end(page)}
if(req.method==='POST'&&path==='/api/guest-session'){
if(req.headers.origin!==opts.origin)throw new HttpError(403,'Origin rejected');await emptyBody(req);
const token=cookieToken(req),u=await sessionUser(db,token);if(u){if(u.role!=='client')throw new HttpError(403,'Выйдите из рабочего кабинета перед оформлением заявки');return json(res,200,{ok:true})}
if(token)throw new HttpError(401,'Сессия истекла. Откройте кабинет и войдите или начните новую сессию в другом браузере');
if(concurrent>=2)throw new HttpError(429,'Попробуйте чуть позже');concurrent++;
try{
if(opts.signatureCommercial)await rate(db,'guest-create',60,30);
const secret=randomBytes(32).toString('hex'),id=randomUUID(),login='guest-'+randomBytes(16).toString('hex'),hash=await hashPassword(randomBytes(32).toString('hex'));
await tx(db,async c=>{await c.query('SELECT pg_advisory_xact_lock(10102027)');const {rows:[r]}=await c.query('SELECT count(*)::int AS n FROM pilot_guests');if(r.n>=cap)throw new HttpError(429,'Лимит тестовых клиентов достигнут');await c.query("INSERT INTO cloud_users(id,login,password_hash,role) VALUES($1,$2,$3,'client')",[id,login,hash]);await c.query('INSERT INTO pilot_guests(user_id) VALUES($1)',[id]);await c.query("INSERT INTO cloud_sessions(token_hash,user_id,expires_at) VALUES($1,$2,now()+interval '7 days')",[digest(secret),id])});
return json(res,201,{ok:true},{'Set-Cookie':'mdn_session='+secret+'; Path=/; HttpOnly; SameSite=Strict; Max-Age='+age+(opts.secure?'; Secure':'')})
}finally{concurrent--}}
return handler(req,res)
}catch(e){if(!res.headersSent)json(res,e instanceof HttpError?e.status:500,{error:e instanceof HttpError?e.message:'Internal error'});else res.end();if(!(e instanceof HttpError))console.error('Pilot request failed',e.name)}});return server}
