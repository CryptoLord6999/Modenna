"""Union 007: exact optional release adapter; accepted tree retained."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="3b4440dddbcf2d0438d90ce3875e5bfa64383fac"
ADDED={"union/live/render.mjs","union/live/live.css","union/live/live.js","union/live/start.mjs","union/live/browser.py","union/live/render.test.mjs","union/live/check.py","docs/union-007-live.md",".github/workflows/union-live-007.yml"}
HOOKS={b"signature/command/render.mjs",b"cloud-010/guest.mjs"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items() if p not in HOOKS),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
source=git("show",BASE+":signature/command/render.mjs")
a=b"export async function commandRoutes({commercial=false,unionCommand}={}){"
b=b" return (req,res,path)=>{"
extra=b""" if(unionLive!==undefined){
  if(typeof unionLive?.decorate!=='function'||typeof unionLive.css!=='string'||typeof unionLive.js!=='string')throw Error('Invalid Union Live adapter');
  const [page,type]=routes.get('/desk');
  routes.set('/desk',[unionLive.decorate(page),type]);
  routes.set('/union-live.css',[unionLive.css,'text/css; charset=utf-8']);
  routes.set('/union-live.js',[unionLive.js,'text/javascript; charset=utf-8']);
 }
"""
assert source.count(a)==source.count(b)==1
assert git("show","HEAD:signature/command/render.mjs")==source.replace(a,b"export async function commandRoutes({commercial=false,unionCommand,unionLive}={}){").replace(b,extra+b)
source=git("show",BASE+":cloud-010/guest.mjs")
a=b"const command=await commandRoutes({commercial:!!opts.signatureCommercial,unionCommand:opts.unionCommand});"
assert source.count(a)==1
assert git("show","HEAD:cloud-010/guest.mjs")==source.replace(a,b"const command=await commandRoutes({commercial:!!opts.signatureCommercial,unionCommand:opts.unionCommand,unionLive:opts.unionLive});")
print("PASS Union 007 exact presentation hooks; publication engine and accepted tree unchanged")
