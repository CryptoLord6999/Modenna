"""Final acceptance: freeze every byte and file mode from accepted 009."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="d4a78769dbc5f33094da77830f36fdd97a159b99"
ADDED={"signature/final/check.py","signature/final/evidence.py","signature/final/integrity.sql","docs/signature-010-final.md","docs/signature-final-board.md",".github/workflows/signature-010.yml"}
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
    print(f"PASS {len(old)} accepted paths unchanged; six acceptance-only additions")
if __name__=="__main__":main()
