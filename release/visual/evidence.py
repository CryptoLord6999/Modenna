"""Check integrated evidence plus visible receipt preview, not aesthetic quality."""
import json,runpy
from pathlib import Path
from PIL import Image
ROOT=Path(__file__).resolve().parents[2]
inspect=runpy.run_path(str(ROOT/"signature/final/evidence.py"))["inspect"]
OUT=ROOT/"signature-release-002-evidence"
labels=("guest","gallery","receipt","client-home","queue","studio","restore","published","public","executive")
report=[]
for engine in ("chromium","webkit"):
    for width in (320,390,768,1440):
        for label in labels:
            report.append(inspect(OUT/f"{engine}-{width}-{label}.png",width))
        path=OUT/f"{engine}-{width}-receipt-preview.png"
        report.append(inspect(path))
        with Image.open(path) as image:
            image.load()
            im=image.convert("RGB")
            im.thumbnail((128,128))
            colors=im.getcolors(maxcolors=16384)
            assert colors and len(colors)>32,(engine,width,"flat preview")
            assert max(n for n,_ in colors)<im.width*im.height*.97,(engine,width,"near-uniform preview")
for key in ("contact","original","poster","winter","light","one"):
    report.append(inspect(OUT/f"format-{key}.png"))
assert len(report)==94 and len({x["file"] for x in report})==94
assert len(list(OUT.glob("*.png")))==94
(OUT/"manifest.json").write_text(json.dumps({"screenshots":report,"integrated_configurations":8,"visible_receipt_preview_checks":8,"human_visual_approval":False,"physical_iphone":False,"commercial_release":False},indent=2),encoding="utf-8")
print("PASS 94 screenshot files; eight non-flat visible receipt previews; manual acceptance remains open")
