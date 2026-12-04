"""Scope gate for Perfection 003: append-only operator presentation, no core changes."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="539e8cce521dbe03bb600f4b8ef451393af9f3ef"
CHANGED={"signature/atelier/atelier.css","signature/command/command.css","signature/command/command.js"}
ADDED={"perfection/atelier/check.py","perfection/atelier/browser.py","docs/perfection-003-atelier.md",".github/workflows/perfection-atelier-003.yml"}
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new),"Accepted files missing"
    assert {p for p,v in old.items() if new[p]!=v}==CHANGED,"Unexpected modification"
    assert set(new)-set(old)==ADDED,"Unexpected additions"
    for path in CHANGED:
        assert old[path].split()[0]==new[path].split()[0],"File mode changed"
        before=git("show",BASE+":"+path);after=git("show","HEAD:"+path)
        assert after.startswith(before) and len(after)>len(before),path
    print("PASS three append-only presentation files; all other accepted paths unchanged")
if __name__=="__main__":main()
