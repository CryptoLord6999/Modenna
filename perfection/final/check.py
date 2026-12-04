"""Freeze the accepted product tree; final iteration adds evidence and governance only."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="6280524572bfc3c42b346d915e272cf111f824cc"
ADDED={"perfection/final/check.py","perfection/final/evidence.py","perfection/final/integrity.sql","docs/perfection-005-acceptance.md","docs/perfection-005-board.md",".github/workflows/perfection-final-005.yml"}
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(new)-set(old)==ADDED,"Unexpected additions"
    assert all(new.get(p)==v for p,v in old.items()),"Accepted path changed or missing"
    print("PASS exact accepted product tree; six audit additions only")
if __name__=="__main__":main()
