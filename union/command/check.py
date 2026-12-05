"""Union 005: exact optional desk adapter only; accepted tree retained."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="dacc1a2d7935ce756880f929314a22fbfe8c8e25"
ADDED={"union/command/render.mjs","union/command/command.css","union/command/command.js","union/command/start.mjs","union/command/browser.py","union/command/render.test.mjs","union/command/check.py","docs/union-005-command.md",".github/workflows/union-command-005.yml"}
HOOKS={b"signature/command/render.mjs",b"cloud-010/guest.mjs"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items() if p not in HOOKS),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
source=git("show",BASE+":signature/command/render.mjs")
a=b"export async function commandRoutes({commercial=false}={}){"
b=b" return (req,res,path)=>{"
extra=b""" if(unionCommand!==undefined){
  if(typeof unionCommand?.decorate!=='function'||typeof unionCommand.css!=='string'||typeof unionCommand.js!=='string')throw Error('Invalid Union Command adapter');
  const [page,type]=routes.get('/desk');
  routes.set('/desk',[unionCommand.decorate(page),type]);
  routes.set('/union-command.css',[unionCommand.css,'text/css; charset=utf-8']);
  routes.set('/union-command.js',[unionCommand.js,'text/javascript; charset=utf-8']);
 }
"""
assert source.count(a)==source.count(b)==1
assert git("show","HEAD:signature/command/render.mjs")==source.replace(a,b"export async function commandRoutes({commercial=false,unionCommand}={}){").replace(b,extra+b)
source=git("show",BASE+":cloud-010/guest.mjs")
a=b"const command=await commandRoutes({commercial:!!opts.signatureCommercial});"
assert source.count(a)==1
assert git("show","HEAD:cloud-010/guest.mjs")==source.replace(a,b"const command=await commandRoutes({commercial:!!opts.signatureCommercial,unionCommand:opts.unionCommand});")
print("PASS Union 005 exact optional presentation hooks; accepted templates, business handlers and database unchanged")
