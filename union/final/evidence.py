"""Require the complete integrated matrix; do not infer manual visual approval."""
import json,runpy
from pathlib import Path
ROOT=Path(__file__).resolve().parents[2]
inspect=runpy.run_path(str(ROOT/"signature/final/evidence.py"))["inspect"]
OUT=ROOT/"union-008-evidence"
labels=("guest","gallery","receipt","client-home","queue","studio","restore","published","public","executive")
report=[]
for engine in ("chromium","webkit"):
    for width in (320,390,768,1440):
        for label in labels:
            report.append(inspect(OUT/f"{engine}-{width}-{label}.png",width))
for key in ("contact","original","poster","winter","light","one"):
    report.append(inspect(OUT/f"format-{key}.png"))
assert len(report)==86 and len({x["file"] for x in report})==86
assert len(list(OUT.glob("*.png")))==86
(OUT/"manifest.json").write_text(json.dumps({"screenshots":report,"integrated_configurations":8,"human_visual_approval":False,"physical_iphone":False,"commercial_release":False},indent=2),encoding="utf-8")
print("PASS 86 integrated screenshot files; visual release gates remain open")
