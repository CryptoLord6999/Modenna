import {test} from 'node:test';
import assert from 'node:assert/strict';
import {commandRoutes} from '../../signature/command/render.mjs';
import {unionCommandAssets,applyUnionCommand} from './render.mjs';
function request(handler,path,method='GET'){
 let status,headers,body;
 const matched=handler({method},{writeHead(s,h){status=s;headers=h},end(b){body=b}},path);
 return {matched,status,headers,body};
}
test('opt-in desk decorator retains original scripts, controls and CSP; legacy fallback unchanged',async()=>{
 const original=await commandRoutes({commercial:true}),assets=await unionCommandAssets();
 const adapted=await commandRoutes({commercial:true,unionCommand:assets});
 const a=request(original,'/desk'),b=request(adapted,'/desk');
 assert.equal(a.status,200);assert.equal(b.status,200);assert.deepEqual(a.headers,b.headers);
 assert.equal(b.body,applyUnionCommand(a.body));
 assert.match(b.body,/id="union-order-context" hidden/);
 assert.deepEqual([...b.body.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]).slice(0,-1),[...a.body.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]));
 assert.match(b.body,/id="canvas"/);assert.match(b.body,/id="qc"/);assert.match(b.body,/id="live-panel"/);
 assert.equal(request(original,'/union-command.js').matched,false);
 assert.equal(request(adapted,'/union-command.js').body,assets.js);
 assert.equal(request(adapted,'/union-command.css').body,assets.css);
 assert.equal(request(adapted,'/union-command.js','POST').matched,false);
 for(const path of ['/signature-command.js','/signature-client.js','/signature-live.js'])assert.deepEqual(request(adapted,path),request(original,path));
 assert.throws(()=>applyUnionCommand(b.body));assert.throws(()=>applyUnionCommand(a.body.replace('<p id="brief"></p>','')));
 await assert.rejects(commandRoutes({unionCommand:{}}));
});
