"""Signature 007: only exact desk adapter integration and explicit additions."""
import subprocess
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
BASE="e4ad6525ec296c95d36961644e5c6975653e6ba6"
TARGET="signature/command/render.mjs"
ADDED={"signature/live/live.css","signature/live/live.js","signature/live/render.mjs","signature/live/check.py","signature/live/browser.py","docs/signature-007-live.md",".github/workflows/signature-007.yml"}
def git(*args):return subprocess.check_output(["git",*args],cwd=ROOT)
def tree(ref):return dict((p.split(b"\t",1)[1].decode(),p.split(b"\t",1)[0]) for p in git("ls-tree","-r","-z",ref).split(b"\0") if p)
def main():
    subprocess.run(["git","merge-base","--is-ancestor",BASE,"HEAD"],cwd=ROOT,check=True)
    old,new=tree(BASE),tree("HEAD")
    assert set(old)<=set(new)
    assert {p for p in old if old[p]!=new[p]}=={TARGET}
    assert set(new)-set(old)==ADDED
    assert old[TARGET].split()[:2]==new[TARGET].split()[:2]
    expected=git("show",BASE+":"+TARGET).decode().replace("const read=p=>","import {applyLive,liveAssets} from '../live/render.mjs';\nconst read=p=>",1).replace(" const routes=new Map(["," const live=await liveAssets();\n const routes=new Map([",1).replace("[applyCommand(html),'text/html; charset=utf-8']","[applyLive(applyCommand(html)),'text/html; charset=utf-8']",1).replace("  ['/signature-command.css'","  ['/signature-live.css',[live.css,'text/css; charset=utf-8']],\n  ['/signature-live.js',[live.js,'text/javascript; charset=utf-8']],\n  ['/signature-command.css'",1)
    assert git("show","HEAD:"+TARGET).decode()==expected
    print(f"PASS {len(old)-1} unchanged paths and exact Live desk integration")
if __name__=="__main__":main()
