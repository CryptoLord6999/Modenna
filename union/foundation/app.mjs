// Opt-in Union route adapter. No modification of Perfection routes, sessions or data.
import {guestApp} from '../../cloud-010/guest.mjs';
import {cookieToken,sessionUser} from '../../cloud-006/auth.mjs';
import {list,HttpError} from '../../cloud-006/service.mjs';
import {context} from './contract.mjs';
const path='/api/union/context';
const send=(res,status,data,extra={})=>{
 res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store','X-Content-Type-Options':'nosniff','Referrer-Policy':'no-referrer','Content-Security-Policy':"default-src 'none'; frame-ancestors 'none'",...extra});
 res.end(JSON.stringify(data));
};
export async function unionApp(db,opts){
 if(opts?.unionEnabled!==true)throw new Error('Explicit Union opt-in required');
 const server=await guestApp(db,{...opts,signatureCommercial:true});
 const core=server.listeners('request')[0];
 if(typeof core!=='function'||server.listenerCount('request')!==1)throw new Error('Core adapter mismatch');
 server.removeListener('request',core);
 server.on('request',async(req,res)=>{
  // Match only the new exact route; every other request remains owned by Perfection.
  let url;
  try{url=new URL(req.url,'http://local')}catch{return core(req,res)}
  if(url.pathname!==path)return core(req,res);
  try{
   if(req.method!=='GET')return send(res,405,{error:'Method not allowed'},{Allow:'GET'});
   if(url.search)throw new HttpError(400,'Unexpected query');
   const u=await sessionUser(db,cookieToken(req));
   if(!u)throw new HttpError(401,'Authentication required');
   if(!['client','operator','owner'].includes(u.role))throw new HttpError(403,'Unsupported role');
   const orders=await list(db,u);
   return send(res,200,context(u.role,orders.length));
  }catch(e){if(!res.headersSent)send(res,e instanceof HttpError?e.status:500,{error:e instanceof HttpError?e.message:'Internal error'});else res.end()}
 });
 return server;
}
