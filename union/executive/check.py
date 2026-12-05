"""Union 006: exact optional director adapter; preserve accepted core."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="cbe3e23658ef304899d8312869d366586fe1241d"
ADDED={"union/executive/model.mjs","union/executive/render.mjs","union/executive/executive.js","union/executive/executive.css","union/executive/start.mjs","union/executive/render.test.mjs","union/executive/browser.py","union/executive/check.py","docs/union-006-executive.md",".github/workflows/union-executive-006.yml"}
HOOK=b"cloud-008/server.mjs"
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items() if p!=HOOK),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
source=git("show",BASE+":cloud-008/server.mjs")
a=b"const executive=opts.signatureExecutive?await executiveAssets():null;"
b=b"if(p==='/director'||p.startsWith('/api/director/'))"
c=b"if(p==='/director'&&m==='GET')return send(res,200,executive?applyExecutive(html):html,'text/html; charset=utf-8');"
extra=b"const union=opts.unionExecutive;if(union!==undefined&&(!executive||typeof union?.decorate!=='function'||typeof union.css!=='string'||typeof union.js!=='string'))throw Error('Invalid Union Executive adapter');"
assets=b"if(union&&m==='GET'&&p==='/union-executive.css')return send(res,200,union.css,'text/css; charset=utf-8');if(union&&m==='GET'&&p==='/union-executive.js')return send(res,200,union.js,'text/javascript; charset=utf-8');"
replacement=b"if(p==='/director'&&m==='GET'){const page=executive?applyExecutive(html):html;return send(res,200,union?union.decorate(page):page,'text/html; charset=utf-8')}"
assert source.count(a)==source.count(b)==source.count(c)==1
assert git("show","HEAD:cloud-008/server.mjs")==source.replace(a,a+extra).replace(b,assets+b).replace(c,replacement)
print("PASS Union 006 exact optional owner presentation adapter; financial endpoints and original files unchanged")
