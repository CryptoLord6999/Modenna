"""Final freeze: exactly one reviewed portrait presentation bugfix; no other existing files may change."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="dd453cba68532f84dd36fb29d8ce72903be2e210"
ADDED={"union/final/browser.py","union/final/check.py","union/final/integrity.sql","union/final/evidence.py","docs/union-008-perfection.md",".github/workflows/union-perfection-008.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1],p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
FIX=b"union/atelier/atelier.js"
assert all(new.get(p)==v for p,v in old.items() if p!=FIX),"Accepted file modified or removed"
source=git("show",BASE+":union/atelier/atelier.js")
anchor=b" sync();\n})();\n"
fix=b""" // Synchronize the thumbnail from the authoritative portrait on every completed refresh.
 // Uploads can finish without a distinct observed status mutation.
 const previousRefresh=refresh;
 refresh=function(...args){
  const result=previousRefresh.apply(this,args);
  const thumb=get('atelier-portrait');
  if(thumb.getAttribute('src')!==portrait)thumb.src=portrait;
  return result;
 };
"""
assert source.count(anchor)==1
assert git("show","HEAD:union/atelier/atelier.js")==source.replace(anchor,fix+anchor),"Unexpected portrait bugfix change"
assert {p.decode() for p in set(new)-set(old)}==ADDED,"Unexpected additions"
print("PASS Union 008 feature freeze: only exact thumbnail synchronization bugfix")
