"""Union 003: exact one presentation hook; preserve all other accepted files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="3f38ee99118c4c1169e9772217bfec678068cc2f"
ADDED={"union/client/render.mjs","union/client/client.css","union/client/client.js","union/client/start.mjs","union/client/browser.py","union/client/render.test.mjs","union/client/check.py","docs/union-003-client.md",".github/workflows/union-client-003.yml"}
HOOK=b"cloud-010/guest.mjs"
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert all(new.get(p)==v for p,v in old.items() if p!=HOOK),"Accepted file modified or removed"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
source=git("show",BASE+":cloud-010/guest.mjs")
anchor=b"page=await renderSmart(page);\n"
extra=b"// Opt-in Union Client presentation only; default guest page is unchanged.\nif(opts.unionClientDecorator!==undefined){if(typeof opts.unionClientDecorator!=='function')throw Error('Invalid Union Client decorator');page=await opts.unionClientDecorator(page)}\n"
assert source.count(anchor)==1
assert git("show","HEAD:cloud-010/guest.mjs")==source.replace(anchor,anchor+extra),"Unexpected core change"
print("PASS Union 003 exact opt-in hook; original layouts, handlers, permissions and tests unchanged")
