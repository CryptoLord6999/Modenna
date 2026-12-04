"""Scope gate for Perfection 004: append-only coherence presentation, no core changes."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="0b7dd97c199ce5f035d509062b8216becc7f0647"
CHANGED={"signature/design/tokens.css","signature/executive/executive.css","signature/executive/executive.js","signature/live/live.css","signature/live/live.js","signature/atelier/atelier.js"}
ADDED={"perfection/coherence/check.py","perfection/coherence/browser.py","docs/perfection-004-coherence.md",".github/workflows/perfection-coherence-004.yml"}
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
    print("PASS six append-only presentation files; all other accepted paths unchanged")
if __name__=="__main__":main()
