"""Union 004: exact optional studio hook; preserve all other accepted files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="26958096ab03d98783e98fe5a9610cc14bb14632"
ADDED={"union/atelier/render.mjs","union/atelier/atelier.css","union/atelier/atelier.js","union/atelier/start.mjs","union/atelier/browser.py","union/atelier/render.test.mjs","union/atelier/check.py","docs/union-004-atelier.md",".github/workflows/union-atelier-004.yml"}
HOOK=b"cloud-007/server.mjs"
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items() if p!=HOOK),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
source=git("show",BASE+":cloud-007/server.mjs")
a=b"const atelier=opts.signatureAtelier?await atelierAssets():null;\n"
extra=b"if(opts.unionAtelierDecorator!==undefined&&(!atelier||typeof opts.unionAtelierDecorator!=='function'))throw Error('Invalid Union Atelier decorator');\n"
b=b"const page=studioPage(order);return send(res,atelier?atelier(page):page)"
replacement=b"const page=studioPage(order),styled=atelier?atelier(page):page;return send(res,opts.unionAtelierDecorator?await opts.unionAtelierDecorator(styled):styled)"
assert source.count(a)==source.count(b)==1
assert git("show","HEAD:cloud-007/server.mjs")==source.replace(a,a+extra).replace(b,replacement),"Unexpected core change"
print("PASS Union 004 exact opt-in studio hook; accepted handlers, templates and database unchanged")
