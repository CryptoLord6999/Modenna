import {readFile} from 'node:fs/promises';
import {pathToFileURL} from 'node:url';
import {app as baseApp} from '../cloud-006/server.mjs';
import {pool,migrate} from '../cloud-006/db.mjs';
import {sessionUser,cookieToken} from '../cloud-006/auth.mjs';
import {getOrder,HttpError} from '../cloud-006/service.mjs';
import {atelierAssets} from '../signature/atelier/render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const safe=v=>JSON.stringify(v).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
const csp="default-src 'none'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src data: blob:; frame-src 'self' about:; connect-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'self'";
function send(res,body,type='text/html; charset=utf-8',status=200){res.writeHead(status,{'Content-Type':type,'Cache-Control':'no-store','Content-Security-Policy':csp,'X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer'});res.end(body)}
function replaceOne(s,a,b){if(!s.includes(a))throw Error('Source adapter mismatch: '+a.slice(0,100));return s.replace(a,b)}
export async function makeApp(db,opts){
const atelier=opts.signatureAtelier?await atelierAssets():null;
if(opts.unionAtelierDecorator!==undefined&&(!atelier||typeof opts.unionAtelierDecorator!=='function'))throw Error('Invalid Union Atelier decorator');
const [client,editor,enhancement,css,desk,deskJS,deskCSS,clientBridge,studioBridge,reviewBridge]=await Promise.all(['../spatial/client-004/index.html','../unity/templates/index.html','../spatial/studio-005/enhancement.js','../spatial/studio-005/enhancement.css','./desk.html','./desk.js','./desk.css','./client-bridge.js','./studio-bridge.js','./review-bridge.js'].map(read));
let clientPage=client.replaceAll('Демонстрационная версия оформления: заявка сохраняется только в этой вкладке. Оплата и отправка оператору не выполняются.','Заявка поступает в защищённую очередь производства. Оплата пока недоступна.').replaceAll('Сохранить тестовую заявку','Отправить заявку').replaceAll('Тестовая заявка сохранена','Заявка принята').replaceAll('Содержимое сохранено в текущей вкладке; оператор пока не уведомлён.','Заявка сохранена в серверной базе. Статус доступен в кабинете.').replaceAll('Данные примерки не отправляются на сервер.','Данные примерки передаются серверу только при оформлении заявки.').replaceAll('Заявка не отправлена на сервер','Заявка сохранена на сервере');
clientPage=replaceOne(clientPage,'</header>','<a href="/desk">Кабинет</a></header>');
const a=clientPage.indexOf("by('order-form').onsubmit="),b=clientPage.indexOf("by('receipt-download').onclick=",a);if(a<0||b<0)throw Error('Client submission adapter mismatch');clientPage=clientPage.slice(0,a)+clientBridge+'\n'+clientPage.slice(b);
const restore=clientPage.indexOf('try{const id=sessionStorage.getItem(receiptKey)');if(restore<0)throw Error('Client restore adapter mismatch');clientPage=clientPage.slice(0,restore)+'render();\n</script></body></html>';
const start=enhancement.indexOf('main.inert=true;');if(start<0)throw Error('Studio adapter mismatch');let studio=enhancement.slice(0,start)+studioBridge+'\n})();';
studio=replaceOne(studio,"const storeKey='unity003-draft-v1', maxHistory=16;","const storeKey='cloud007-memory-only', maxHistory=16;");
studio=replaceOne(studio,"$('u-save').textContent='Только в этой вкладке'","$('u-save').textContent='Черновик изменён · сохраните на сервер'");
const editorBase=editor.replace('</head>','<style>'+css+'</style></head>');
function studioPage(order){const b=order.incoming.brief;const s=order.design||{selected:b.template,portrait:b.photo||null,objects:null,fields:{name:b.name,role:b.role,...b.contacts}};return editorBase.replace('</script></body></html>',()=>'</script><script>const CLOUD_INITIAL='+safe({id:order.id,version:order.version,design:s})+';</script><script>'+studio+'</script></body></html>')}
function reviewPage(s){return editorBase.replace('</script></body></html>',()=>'</script><script>const REVIEW_STATE='+safe(s)+';</script><script>'+reviewBridge+'</script></body></html>')}
const server=baseApp(db,opts),original=server.listeners('request')[0];server.removeAllListeners('request');
server.on('request',async(req,res)=>{try{const url=new URL(req.url,'http://local'),path=url.pathname;if(req.method!=='GET')return original(req,res);
if(path==='/'||path==='/desk')return send(res,desk);
if(path==='/desk.js')return send(res,deskJS,'text/javascript; charset=utf-8');
if(path==='/desk.css')return send(res,deskCSS,'text/css; charset=utf-8');
if(path==='/client')return send(res,clientPage);
if(path==='/studio'||path==='/review'){const u=await sessionUser(db,cookieToken(req));if(!u)throw new HttpError(401,'Authentication required');const order=await getOrder(db,u,url.searchParams.get('order')||'');if(path==='/studio'){if(u.role!=='operator'||!order.operatorAssigned||order.status!=='in_work'||!order.incoming)throw new HttpError(403,'Assigned operator only');const page=studioPage(order),styled=atelier?atelier(page):page;return send(res,opts.unionAtelierDecorator?await opts.unionAtelierDecorator(styled):styled)}
const s=order.status==='approved'?order.approved?.design:order.status==='awaiting'?order.submitted?.design:order.status==='review'&&u.role!=='client'?order.design:null;if(!s)throw new HttpError(404,'Review unavailable');return send(res,reviewPage(s))}
return original(req,res);
}catch(e){if(!res.headersSent)send(res,JSON.stringify({error:e instanceof HttpError?e.message:'Internal error'}),'application/json; charset=utf-8',e instanceof HttpError?e.status:500);else res.end();if(!(e instanceof HttpError))console.error(e.name)}});return server}
if(process.argv[1]&&import.meta.url===pathToFileURL(process.argv[1]).href){const db=pool();await migrate(db);const server=await makeApp(db,{origin:process.env.PUBLIC_ORIGIN||process.env.RENDER_EXTERNAL_URL,secure:process.env.LOCAL_INSECURE!=='1'});server.requestTimeout=30000;server.listen(Number(process.env.PORT||3000),'0.0.0.0');for(const sig of ['SIGTERM','SIGINT'])process.on(sig,()=>server.close(async()=>{await db.end();process.exit(0)}))}
