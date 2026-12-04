"""Final evidence matrix: inherited 156 + Perfection 64, not a human visual certificate."""
import hashlib,json,runpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
legacy=runpy.run_path(str(ROOT/"signature/final/evidence.py"))
def main():
    report=json.loads((ROOT/"signature-final-evidence/browser-manifest.json").read_text())["screenshots"]
    assert len(report)==156
    for item in report:
        assert legacy["inspect"](ROOT/item["file"])==item,item["file"]
    for directory,labels in {
        "perfection-002-evidence":("gallery","review","client","access"),
        "perfection-003-evidence":("queue","studio"),
        "perfection-004-evidence":("distribution","executive"),
    }.items():
        for engine in ("chromium","webkit"):
            for width in (320,390,768,1440):
                for label in labels:
                    report.append(legacy["inspect"](ROOT/directory/f"{engine}-{width}-{label}.png",width))
    assert len(report)==220 and len({x["file"] for x in report})==220
    out=ROOT/"perfection-final-evidence";out.mkdir(exist_ok=True)
    (out/"manifest.json").write_text(json.dumps({"screenshots":report,"scenario_configurations":88,"human_visual_approval":False,"physical_iphone":False,"commercial_release":False},indent=2),encoding="utf-8")
    print("PASS 220 screenshot files, 88 scenario configurations; manual release gates remain open")
if __name__=="__main__":main()
