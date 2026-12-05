import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {atelierAssets} from '../../signature/atelier/render.mjs';
import {renderUnionAtelier,applyUnionAtelier} from './render.mjs';
test('outer decorator preserves all previous scripts and fails closed',async()=>{
 const source=await readFile(new URL('../../unity/templates/index.html',import.meta.url),'utf8');
 const page=(await atelierAssets())(source),output=await renderUnionAtelier(page),end='</body></html>';
 assert.equal(output.slice(output.indexOf('<script'),output.indexOf('<script id="union-atelier-script">')),page.trimEnd().slice(page.indexOf('<script'),-end.length));
 assert.match(output,/data-union-atelier="004"/);
 assert.match(output,/id="union-tools"/);
 await assert.rejects(renderUnionAtelier(output));
 await assert.rejects(renderUnionAtelier(page.replace('<p id="atelier-summary"></p>','')));
 assert.throws(()=>applyUnionAtelier(page,'</style>',''));
 assert.throws(()=>applyUnionAtelier(page,'','</script>'));
});
