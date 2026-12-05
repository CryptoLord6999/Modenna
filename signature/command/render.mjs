import {readFile} from 'node:fs/promises';
import {applyLive,liveAssets} from '../live/render.mjs';
import {applyClient,executiveAssets} from '../executive/render.mjs';
import {applyAccess} from '../commercial/render.mjs';
const read=p=>readFile(new URL(p,import.meta.url),'utf8');
const headers={'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'self'; style-src 'self'; script-src 'self'; base-uri 'none'; form-action 'self'; frame-ancestors 'none'"};
function once(s,a,b){
 if(s.indexOf(a)<0||s.indexOf(a)!==s.lastIndexOf(a))throw Error('Command anchor mismatch: '+a);
 return s.replace(a,()=>b);
}
export function applyCommand(html){
 if(html.includes('signature-command.js'))throw Error('Command already applied');
 html=once(html,'</head>','<link rel="stylesheet" href="/signature-command.css"><script defer src="/signature-command.js"></script></head>');
 html=once(html,'<div id="queue"></div>','<nav id="command-filter" aria-label="Этапы производства" hidden></nav><p id="command-summary" role="status" hidden></p><div id="queue"></div><p id="command-empty" hidden>Нет заказов по выбранному фильтру.</p>');
 html=once(html,'<article><h2','<article><p id="command-context" hidden></p><h2');
 return once(html,'<ol id="history">','<h3 id="command-history-label" hidden>История заказа</h3><ol id="history">');
}
export async function commandRoutes({commercial=false,unionCommand,unionLive}={}){
 const [html,tokens,css,js]=await Promise.all([read('../../cloud-008/desk.html'),read('../design/tokens.css'),read('./command.css'),read('./command.js')]);
 const live=await liveAssets();
 const executive=await executiveAssets();
 const routes=new Map([
  ['/desk',[commercial?applyAccess(applyClient(applyLive(applyCommand(html)))):applyClient(applyLive(applyCommand(html))),'text/html; charset=utf-8']],
  ['/signature-client.css',[executive.clientCss,'text/css; charset=utf-8']],
  ['/signature-client.js',[executive.clientJs,'text/javascript; charset=utf-8']],
  ['/signature-live.css',[live.css,'text/css; charset=utf-8']],
  ['/signature-live.js',[live.js,'text/javascript; charset=utf-8']],
  ['/signature-command.css',[tokens+'\n'+css,'text/css; charset=utf-8']],
  ['/signature-command.js',[js,'text/javascript; charset=utf-8']]
 ]);
 if(unionCommand!==undefined){
  if(typeof unionCommand?.decorate!=='function'||typeof unionCommand.css!=='string'||typeof unionCommand.js!=='string')throw Error('Invalid Union Command adapter');
  const [page,type]=routes.get('/desk');
  routes.set('/desk',[unionCommand.decorate(page),type]);
  routes.set('/union-command.css',[unionCommand.css,'text/css; charset=utf-8']);
  routes.set('/union-command.js',[unionCommand.js,'text/javascript; charset=utf-8']);
 }
 if(unionLive!==undefined){
  if(typeof unionLive?.decorate!=='function'||typeof unionLive.css!=='string'||typeof unionLive.js!=='string')throw Error('Invalid Union Live adapter');
  const [page,type]=routes.get('/desk');
  routes.set('/desk',[unionLive.decorate(page),type]);
  routes.set('/union-live.css',[unionLive.css,'text/css; charset=utf-8']);
  routes.set('/union-live.js',[unionLive.js,'text/javascript; charset=utf-8']);
 }
 return (req,res,path)=>{
  if(req.method!=='GET'||!routes.has(path))return false;
  const [body,type]=routes.get(path);res.writeHead(200,{...headers,'Content-Type':type});res.end(body);return true;
 };
}
