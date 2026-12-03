"""Build browser CI with a neutral fixture, not the private preview or its portrait."""
from pathlib import Path
import base64
import shutil
import subprocess
import sys
import tempfile

ROOT=Path(__file__).resolve().parents[1]
OUT=Path(sys.argv[1]).resolve()
OUT.mkdir(parents=True,exist_ok=True)
with tempfile.TemporaryDirectory() as d:
    src=Path(d)
    source='''<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><link rel="stylesheet" href="fitting.css"><script defer src="masterpiece-074.js"></script><script defer src="specimen.js"></script><script defer src="portrait.js"></script><script defer src="fitting.js"></script></head><body>
<h1>Тестовая примерка</h1><div class="intro"><p class="eyebrow">ПРИМЕРОЧНАЯ</p><p>Данные вымышлены.</p></div>
<div class="layout"><form id="details"><label>Имя<input name="name" required></label><label>Подпись<input name="role" required></label><label>О себе<textarea name="about"></textarea></label><input id="photo" type="file" accept="image/png"><input name="email" type="hidden"><label>Тон<select name="tone"><option value="night">Полночь</option><option value="forest">Хвоя</option><option value="glass">Стекло</option></select></label><button type="submit">Выбрать</button><button type="button" id="reset">Сброс</button></form>
<div role="group" aria-label="Формат"><button data-format="swipe" type="button">Свайп</button><button data-format="editorial" type="button">Одна страница</button><button data-format="profile" type="button">Компактный профиль</button></div><article id="fixture-card"><h2></h2><img alt=""></article>
</div></body></html>'''
    (src/'index.html').write_text(source,encoding='utf-8')
    (src/'fitting.css').write_text('[hidden]{display:none!important}',encoding='utf-8')
    photo='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwMCAO+aawQAAAAASUVORK5CYII='
    base64.b64decode(photo.split(',')[1],validate=True)
    (src/'portrait.js').write_text('const demoPortrait='+repr(photo)+';',encoding='utf-8')
    (src/'fitting.js').write_text('''const q=s=>document.querySelector(s);
const form=q('#details');
const draft={name:'Мира Тестова',role:'Фотограф',about:'Тестовый профиль',tone:'night',photo:demoPortrait};
let selected='swipe',job=0;
const value=k=>draft[k];
function bind(){
  for(const k of ['name','role','about','tone'])form.elements[k].value=draft[k];
}
function draw(){
  q('#fixture-card').dataset.format=selected;
  q('#fixture-card h2').textContent=draft.name;
  q('#fixture-card img').src=draft.photo;
}
for(const k of ['name','role','about','tone'])form.elements[k].oninput=()=>{draft[k]=form.elements[k].value;draw();};
for(const b of document.querySelectorAll('[data-format]'))b.onclick=()=>{selected=b.dataset.format;draw();};
q('#photo').onchange=()=>{
  const f=q('#photo').files[0];
  if(!f)return;
  const r=new FileReader();
  r.onload=()=>{draft.photo=String(r.result);draw();};
  r.readAsDataURL(f);
};
bind();draw();''',encoding='utf-8')
    shutil.copyfile(ROOT/'spatial/studio-003/specimen.js',src/'specimen.js')
    shutil.copyfile(ROOT/'prototypes/engine/masterpiece-074.js',src/'masterpiece-074.js')
    subprocess.run([sys.executable,str(ROOT/'spatial/order-lab/build_private.py'),str(src),str(OUT/'night-004')],check=True)
    subprocess.run([sys.executable,str(ROOT/'spatial/order-lab/build_swipe_bridge.py'),str(OUT/'night-004'),str(OUT/'night-005')],check=True)
