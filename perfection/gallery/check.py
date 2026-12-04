"""Scope gate for Perfection 002: append-only client presentation, no core changes."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="3d4461bd0a35cc97e8504b7e911b550893e09122"
CHANGED={"signature/gallery/gallery.css","signature/smart/experience.css","signature/smart/experience.js","signature/executive/client.css","signature/commercial/access.css"}
ADDED={"perfection/gallery/check.py","perfection/gallery/browser.py","docs/perfection-002-gallery.md",".github/workflows/perfection-gallery-002.yml"}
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
    print("PASS five append-only presentation files; all other accepted paths unchanged")
if __name__=="__main__":main()
