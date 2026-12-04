"""Native 004: two append-only lab files and seven additions."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="25e4aee730dc3d052feee6c55ee73be7c3b09670"
CHANGED={"native/shell/shell.css","native/shell/shell.js"}
ADDED={"native/shell/intelligence-model.js","native/shell/intelligence.js","native/intelligence/model.test.mjs","native/intelligence/browser.py","native/intelligence/check.py","docs/native-os-004-review.md",".github/workflows/native-intelligence-004.yml"}
def git(*a):return subprocess.check_output(["git",*a],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
old,new=tree(BASE),tree("HEAD")
assert set(old)<=set(new),"Accepted paths missing"
assert {p for p,v in old.items() if new[p]!=v}==CHANGED,"Unexpected modification"
assert set(new)-set(old)==ADDED,"Unexpected additions"
for path in CHANGED:
    assert old[path].split()[0]==new[path].split()[0],"File mode changed"
    a,b=git("show",BASE+":"+path),git("show","HEAD:"+path)
    assert b.startswith(a) and len(b)>len(a),path
print("PASS: original renderer, source kit, factory and checkpoints remain untouched; additive lab only")
