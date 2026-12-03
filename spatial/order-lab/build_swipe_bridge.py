#!/usr/bin/env python3
"""Wire the operator's swipe order into a *new* staged copy of Mobile Studio 004."""
import shutil
import sys
from pathlib import Path
src=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
if out.exists() or out==src:
    raise SystemExit('Supply a new route; never modify a previously verified candidate.')
shutil.copytree(src,out)
asset=Path(__file__).resolve().parent
fit=out/'fitting'
mobile=out/'spatial/studio-004'
shutil.copyfile(asset/'swipe-context.mjs',fit/'swipe-context.mjs')
shutil.copyfile(asset/'swipe-loader.mjs',mobile/'swipe-loader.mjs')
file=fit/'index.html'
html=file.read_text(encoding='utf-8')
html=html.replace('id="lab-open" hidden>Открыть у оператора →</a>','id="lab-open" hidden>Открыть у оператора →</a><a id="lab-swipe-studio" hidden>Открыть в Mobile Studio →</a>')
file.write_text(html,encoding='utf-8')
file=fit/'ui.mjs'
ui=file.read_text(encoding='utf-8')
ui=ui.replace('    api.open(order.editor);',"""    api.open(order.editor);
    if(order.original.format==='swipe'){
      const mobile=document.getElementById('lab-swipe-studio');
      mobile.href='../spatial/studio-004/?order='+encodeURIComponent(id);
      mobile.hidden=false;
    }""")
file.write_text(ui,encoding='utf-8')
file=mobile/'index.html'
html=file.read_text(encoding='utf-8')
html=html.replace('<script defer src="mobile.js"></script>','<script type="module" src="swipe-loader.mjs"></script>')
assert 'swipe-loader.mjs' in html
file.write_text(html,encoding='utf-8')
file=mobile/'mobile.css'
with file.open('a',encoding='utf-8') as stream:
    stream.write('\\n[hidden]{display:none!important}\\n'.replace('\\\\n','\\n'))
file=mobile/'mobile.js'
js=file.read_text(encoding='utf-8')
guard='const draft = {name: specimen.name, role: specimen.role};'
assert guard in js
js=js.replace(guard,"""const context = globalThis.modennaOrderContext;
const originalCard = context?.originalCard ?? specimen;
const workingCard = context?.workingCard ?? specimen;
const draft = {name: workingCard.name, role: workingCard.role};""")
js=js.replace('const saved = JSON.parse(sessionStorage.getItem(storageKey));','const saved = context ? null : JSON.parse(sessionStorage.getItem(storageKey));')
js=js.replace('draft[key] === specimen[key]','draft[key] === originalCard[key]')
js=js.replace('MP074.standalone({...specimen,...draft})','MP074.standalone({...workingCard,...draft})')
js=js.replace('MP074.standalone(specimen)','MP074.standalone(originalCard)')
js=js.replace('sessionStorage.setItem(storageKey, JSON.stringify(draft));','if (context) context.keep(draft); else sessionStorage.setItem(storageKey, JSON.stringify(draft));')
js=js.replace("byId('reset').onclick = () => {\n  for (const key of Object.keys(draft)) draft[key]=specimen[key];\n  storeAndRender();\n};","""byId('reset').onclick = () => {
  if (context) {
    try {context.reset();}
    catch {byId('feedback').textContent='Не удалось сбросить локальный черновик';return;}
    for (const key of Object.keys(draft)) draft[key]=originalCard[key];
    // After clearing the operator draft, render the original photo and style
    // as well as the original text. The next open rehydrates from the source.
    location.reload();
    return;
  }
  for (const key of Object.keys(draft)) draft[key]=originalCard[key];
  storeAndRender();
};""")
# When a reset rolls back photo or palette only, keep that action enabled as well.
js=js.replace("byId('reset').disabled = Object.keys(draft).every(key => draft[key] === originalCard[key]);",
"""byId('reset').disabled = Object.keys(draft).every(key => draft[key] === originalCard[key]) &&
    (!context || ['photo','theme','about'].every(key => workingCard[key] === originalCard[key]));""")
assert 'context.reset()' in js
file.write_text(js,encoding='utf-8')
