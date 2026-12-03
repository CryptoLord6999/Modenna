#!/usr/bin/env python3
"""Stage a private Night 004 demo from the saved private fitting folder and repo sources."""
import shutil
import sys
from pathlib import Path

root=Path(__file__).resolve().parents[2]
source=Path(sys.argv[1]).resolve()
out=Path(sys.argv[2]).resolve()
if out.exists():
    raise SystemExit('Choose a new candidate directory (never overwrite a live route)')
fitting=out/'fitting'
fitting.mkdir(parents=True)
for name in ['index.html','fitting.css','fitting.js','masterpiece-074.js','specimen.js','portrait.js']:
    shutil.copyfile(source/name, fitting/name)
for name in ['handoff.mjs','operator.mjs','ui.mjs']:
    shutil.copyfile(root/'spatial/order-lab'/name,fitting/name)
html=(fitting/'index.html').read_text(encoding='utf-8')
html=html.replace('</head>','<script type="module" src="ui.mjs"></script></head>')
html=html.replace('href="../"','href="./"').replace('ПРИМЕРОЧНАЯ / 01','ТЕСТОВЫЙ КОНТУР')
html=html.replace('<label>Почта для связи <input name="email" type="email" maxlength="150" placeholder="Необязательно"></label>','<input name="email" type="hidden" value="">')
html=html.replace('<div class="layout">','<div class="lab-note"><p id="lab-info" role="status">Работай с тестовыми данными. Ничего не отправляется на сервер.</p><a id="lab-open" hidden>Открыть у оператора →</a><a href="./">К примерке</a></div><div class="layout">')
(fitting/'index.html').write_text(html,encoding='utf-8')
script=(fitting/'fitting.js').read_text(encoding='utf-8')
script=script.replace('modenna.fitting.v1','modenna.night.fitting.v1')
script+="""
globalThis.nightFit=Object.freeze({
  read:()=>({name:value('name'),role:value('role'),about:value('about'),photo:draft.photo,tone:draft.tone,format:selected}),
  open:(order)=>{job++;q('#photo').value='';for(const k of ['name','role','about','photo','tone'])draft[k]=order[k];draft.email='';selected=order.format;bind();draw();}
});
"""
(fitting/'fitting.js').write_text(script,encoding='utf-8')
with (fitting/'fitting.css').open('a',encoding='utf-8') as f:
    f.write('\\n.lab-note{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:0 0 16px;padding:8px 12px;border:1px solid var(--stroke);border-radius:11px;background:#fff3}.lab-note p{flex:1 1 270px;margin:0;overflow-wrap:anywhere}.lab-note a{display:inline-flex;align-items:center;min-height:44px;font-weight:650}[data-format][disabled]{opacity:.85;cursor:default}\\n'.replace('\\\\n','\\n'))
for rel in ['spatial/studio-004/index.html','spatial/studio-004/mobile.css','spatial/studio-004/mobile.js',
            'spatial/studio-003/studio.css','spatial/studio-003/specimen.js','prototypes/engine/masterpiece-074.js']:
    dest=out/rel;dest.parent.mkdir(parents=True,exist_ok=True)
    shutil.copyfile(root/rel,dest)
mobile=out/'spatial/studio-004/index.html'
mobile.write_text(mobile.read_text(encoding='utf-8').replace('../flow-003.html#orders','../../fitting/').replace('../flow-003.html','../../fitting/').replace('← Заказы','← Примерка'),encoding='utf-8')
