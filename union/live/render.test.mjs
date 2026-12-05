import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commandRoutes} from '../../signature/command/render.mjs';
import {unionLiveAssets,applyUnionLive} from './render.mjs';
import {unionCommandAssets} from '../command/render.mjs';
function request(handler,path,method='GET'){
 let status,headers,body;
 const matched=handler({method},{writeHead(s,h){status=s;headers=h},end(b){body=b}},path);
 return {matched,status,headers,body};
}
test('opt-in release adapter preserves authorized controls and original routes',async()=>{
 const options={commercial:true,unionCommand:await unionCommandAssets()},assets=await unionLiveAssets();
 const old=await commandRoutes(options),next=await commandRoutes({...options,unionLive:assets});
 const a=request(old,'/desk'),b=request(next,'/desk');
 assert.equal(a.status,200);assert.equal(b.status,200);assert.deepEqual(a.headers,b.headers);
 assert.equal(b.body,applyUnionLive(a.body));
 assert.match(b.body,/id="union-release-context" hidden/);
 assert.deepEqual([...b.body.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]).slice(0,-1),[...a.body.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]));
 for(const id of ['live-version','live-approval','live-publication','live-revisions','live-restore','actions','canvas','client-service'])assert.ok(b.body.includes('id="'+id+'"'));
 assert.equal(request(old,'/union-live.js').matched,false);
 assert.equal(request(next,'/union-live.js').body,assets.js);
 assert.equal(request(next,'/union-live.css').body,assets.css);
 assert.equal(request(next,'/union-live.js','POST').matched,false);
 for(const path of ['/signature-live.js','/signature-client.js','/union-command.js'])assert.deepEqual(request(next,path),request(old,path));
 assert.doesNotThrow(()=>new Function(assets.js));
 assert.throws(()=>applyUnionLive(b.body));assert.throws(()=>applyUnionLive(a.body.replace('<h3>Контроль выпуска</h3>','')));
 await assert.rejects(commandRoutes({...options,unionLive:{}}));
});
