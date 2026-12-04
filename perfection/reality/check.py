"""Perfection 001: accepted Signature 010 is immutable; only audit and CI additions."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="3393a8d09a84aadea975a309a9f2f53d8281f82e"
ADDED={"docs/perfection-001-board-decision.md","docs/perfection-001-reality-audit.md","docs/perfection-001-test-environment.md","perfection/reality/check.py",".github/workflows/perfection-reality-001.yml"}
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new),"Accepted files missing"
    assert all(new[p]==v for p,v in old.items()),"Accepted source content or mode changed"
    assert set(new)-set(old)==ADDED,(set(new)-set(old),ADDED)
    print(f"PASS {len(old)} accepted paths unchanged; five Reality Check additions only")
if __name__=="__main__":main()
