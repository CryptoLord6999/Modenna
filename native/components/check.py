"""Native 002: preserve all accepted paths except two append-only lab files."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="f02605b1b6bcab1688f0a2c41042153e3275e2a7"
CHANGED={"native/shell/shell.css","native/shell/shell.js"}
ADDED={"native/shell/components.js","native/components/browser.py","native/components/check.py","docs/native-os-002-review.md",".github/workflows/native-components-002.yml"}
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
print("PASS: two append-only lab files, all other accepted paths unchanged")
