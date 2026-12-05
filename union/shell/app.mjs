import {readFile} from 'node:fs/promises';
import {unionApp} from '../foundation/app.mjs';
const read=p=>readFile(new URL(p,import.meta.url));
export async function shellApp(db,opts){
 if(opts?.unionShellEnabled!==true)throw Error('Explicit Union Shell opt-in required');
 const assets=new Map([
 ['/union',[await read('./index.html'),'text/html; charset=utf-8']],
 ['/union-shell.css',[await read('./shell.css'),'text/css; charset=utf-8']],
 ['/union-shell.js',[await read('./shell.js'),'text/javascript; charset=utf-8']]
 ]);
 const server=await unionApp(db,opts),core=server.listeners('request')[0];
 if(typeof core!=='function'||server.listenerCount('request')!==1)throw Error('Union adapter mismatch');
 server.removeListener('request',core);
 server.on('request',(req,res)=>{
 let path;try{path=new URL(req.url,'http://local').pathname}catch{return core(req,res)}
 if(req.method!=='GET'||!assets.has(path))return core(req,res);
 const [body,type]=assets.get(path);
 res.writeHead(200,{'Content-Type':type,'Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; script-src 'self'; style-src 'self'; connect-src 'self'; base-uri 'none'; frame-ancestors 'none'; form-action 'none'",...(opts.secure?{'Strict-Transport-Security':'max-age=31536000'}:{})});
 res.end(body);
 });
 return server;
}
