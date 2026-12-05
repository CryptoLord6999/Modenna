import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {renderGallery} from '../../signature/gallery/render.mjs';
import {renderSmart} from '../../signature/smart/render.mjs';
import {renderClient,applyClient} from './render.mjs';
test('outer presentation adapter retains every existing script byte',async()=>{
 const source=(await readFile(new URL('../../spatial/client-004/index.html',import.meta.url),'utf8')).trimEnd();
 const page=await renderSmart(await renderGallery(source));
 const output=await renderClient(page),cut=page.indexOf('<script'),end='</body></html>';
 assert.equal(output.slice(output.indexOf('<script'),output.indexOf('<script id="union-client-script">')),page.slice(cut,-end.length));
 assert.match(output,/data-union-client="003"/);
 assert.match(output,/id="union-position"/);
 await assert.rejects(renderClient(output));
 await assert.rejects(renderClient(page.replace('<div class="stage-foot">','<div>')));
 assert.throws(()=>applyClient(page,'</style>',''));
 assert.throws(()=>applyClient(page,'','</script>'));
});
