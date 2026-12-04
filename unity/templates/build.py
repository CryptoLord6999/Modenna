import json,base64,re,hashlib,zipfile
from pathlib import Path
from bs4 import BeautifulSoup
root=Path(__file__).resolve().parent
with zipfile.ZipFile(root/'source-kit.zip') as archive:
 files={n.removeprefix('Modenna-Card-Source-Kit/'):archive.read(n) for n in archive.namelist() if not n.endswith('/') and n.startswith('Modenna-Card-Source-Kit/')}
files={k:files[k] for k in ['README.md', 'index.html', 'demo-media/house-living.webp', 'demo-media/loft.webp', 'demo-media/house.webp', 'demo-media/bedroom.webp', 'demo-media/terrace.webp', 'demo-media/portrait.webp', 'demo-media/living.webp', 'demo-media/contacts.js', 'max-collection/layout.js', 'max-collection/portrait-palette.mjs', 'max-collection/layout.css', 'max-edge/max.css', 'max-dinar/dinar.css', 'max-dinar/dinar.js', 'max-shortlist/decoded-photos.js', 'max-shortlist/objects.js', 'max-shortlist/direct.css', 'max-shortlist/original.js', 'max-card/max.css', 'studio-layouts/palette.mjs', 'max-final/card.html', 'max-final/gallery-original.js', 'max-final/frames.js', 'max-final/index.html', 'max-final/final-gallery.css', 'max-final/poster-rail.css', 'max-final/original.html', 'max-final/gallery-variants.js', 'max-final/dinar.html', 'max-next/next.css', 'max-next/index.html', 'max-next/next.js', 'max-next/review.html', 'max-dinar/thumbs/house-living.webp', 'max-dinar/thumbs/loft.webp', 'max-dinar/thumbs/house.webp', 'max-dinar/thumbs/bedroom.webp', 'max-dinar/thumbs/terrace.webp', 'max-dinar/thumbs/living.webp']}
assets={k:'data:image/webp;base64,'+base64.b64encode(v).decode() for k,v in files.items() if k.endswith('.webp')}
entries={'contact':'max-final/card.html','original':'max-final/original.html','poster':'max-final/card.html','winter':'max-final/dinar.html','light':'max-next/index.html'}
# Preserve source scripts, stylesheet order and markup; adapt only data bindings and layout query.
kit={}
for key,path in entries.items():
 s=BeautifulSoup(files[path],'html.parser'); folder=Path(path).parent
 def resolve(rel):
  import posixpath
  return posixpath.normpath(str(folder/rel.split('?')[0]))
 for l in s.find_all('link',rel='stylesheet'):
  t=s.new_tag('style');t.string=files[resolve(l['href'])].decode();l.replace_with(t)
 scripts=[]
 for sc in s.find_all('script',src=True):
  p=resolve(sc['src']);code=files[p].decode();sc.decompose()
  if p=='max-collection/layout.js':s.html['data-composition']=key;continue
  if p=='max-shortlist/objects.js':continue
  if p=='demo-media/contacts.js':continue
  if p=='max-collection/portrait-palette.mjs':
   code=re.sub(r'^import .*?;\s*','',code);code='(()=>{'+files['studio-layouts/palette.mjs'].decode().replace('export function','function')+'\n'+code+'})();'
  if p=='max-shortlist/original.js':code=code.replace("channel:'instagram',inquiry:new URL('#demo-contact',location.href).href", "channel:'instagram',inquiry:UNITY.instagram || (UNITY.demo ? new URL('#demo-contact',location.href).href : '')")
  code=code.replace("'Привет, Алекс! Мне понравился объект «'","'Привет, '+document.getElementById('name').textContent+'! Мне понравился объект «'")
  scripts.append(code)
 for img in s.find_all('img',src=True):
  p=resolve(img['src']);img['src']=assets.get(p,img['src'])
 kit[key]={'html':str(s),'scripts':scripts}
# One page uses the existing minimal cover, preserving visual grammar, no catalog or gesture controller.
s=BeautifulSoup(kit['original']['html'],'html.parser')
for sel in ['#atlas','#object','#forward','#frames']: 
 for el in s.select(sel):el.decompose()
kit['one']={'html':str(s),'scripts':[]}
raw=files['max-shortlist/objects.js'].decode(); objects=json.loads(raw[raw.index('{'):raw.rindex('}')+1]);
for group in objects.values():
 for ob in group:
  ob['photos']=[[assets[x[0].replace('../','')],x[1]] for x in ob['photos']]
pack={'templates':kit,'portrait':assets['demo-media/portrait.webp'],'objects':objects,'demoScript':files['demo-media/contacts.js'].decode(),'hashes':{k:hashlib.sha256(v).hexdigest() for k,v in files.items()}}
html=Path(__file__).with_name('editor.html').read_text();html=html.replace('/*PACK*/',json.dumps(pack,ensure_ascii=False).replace('<','\\u003c'));out=Path(__import__('sys').argv[1]) if len(__import__('sys').argv)>1 else root/'index.html';out.write_text(html)
print(out, out.stat().st_size, 'source files',len(files))
