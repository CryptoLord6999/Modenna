import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applyExecutive} from '../../signature/executive/render.mjs';
import {applyUnionExecutive,unionExecutiveAssets} from './render.mjs';
import {summarize} from './model.mjs';
test('snapshot uses current counts, distinguishes pending and approved, handles zero',()=>{
 const d={totals:{orders:10},stages:[{status:'received',count:2},{status:'in_work',count:3},{status:'review',count:1},{status:'awaiting',count:1},{status:'approved',count:3}],subscriptions:[{status:'active'},{status:'paused'},{status:'cancelled'}]};
 assert.deepEqual(summarize(d),{total:10,production:6,approvals:1,approved:3,approvedShare:30,subscriptions:{active:1,paused:1,cancelled:1}});
 assert.equal(summarize({totals:{orders:0},stages:[],subscriptions:[]}).approvedShare,null);
 assert.throws(()=>summarize({...d,totals:{orders:9}}));
 assert.throws(()=>summarize({...d,stages:[...d.stages,d.stages[0]]}));
 assert.throws(()=>summarize({...d,subscriptions:[{status:'unknown'}]}));
});
test('director decorator preserves original scripts, forms and anchors',async()=>{
 const original=applyExecutive(await readFile(new URL('../../cloud-008/index.html',import.meta.url),'utf8')),a=await unionExecutiveAssets(),output=a.decorate(original);
 assert.match(output,/data-union-executive="006"/);
 for(const id of ['period','cash','subscription','ledger','operators','stages','executive-period','executive-daily','mrr'])assert.ok(output.includes('id="'+id+'"'));
 assert.deepEqual([...output.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]).slice(0,-1),[...original.matchAll(/<script[^>]*src="([^"]+)"/g)].map(m=>m[1]));
 assert.doesNotThrow(()=>new Function(a.js));
 assert.throws(()=>applyUnionExecutive(output));
 assert.throws(()=>applyUnionExecutive(original.replace('<div class="columns">','')));
});
