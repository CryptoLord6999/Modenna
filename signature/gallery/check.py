"""Signature 003: fail closed on anything outside the Gallery integration."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="93a82a82a1d6b06d8a4aaa91bc109a305d18db08"
ADDED={"signature/gallery/gallery.css","signature/gallery/render.mjs","signature/gallery/check.py","signature/gallery/browser.py","docs/signature-003-gallery.md",".github/workflows/signature-003.yml"}
TARGET="cloud-010/guest.mjs"
def git(*args):
    return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):
    return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new),"Deleted inherited paths"
    assert {p for p in old if old[p]!=new[p]}=={TARGET},"Unapproved inherited changes"
    assert set(new)-set(old)==ADDED,"Unapproved or missing additions"
    assert old[TARGET].split()[:2]==new[TARGET].split()[:2],"Mode/type changed"
    original=git("show",BASE+":"+TARGET).decode()
    expected=original.replace("const read=p=>","import {renderGallery} from '../signature/gallery/render.mjs';\nconst read=p=>",1).replace('const csp="default-src','page=await renderGallery(page);\nconst csp="default-src',1)
    assert git("show","HEAD:"+TARGET).decode()==expected,"Only the two Gallery integration lines may change"
    print(f"PASS {len(old)-1} unchanged paths; exactly two approved integration lines; {len(ADDED)} additions")
if __name__=="__main__":
    main()
