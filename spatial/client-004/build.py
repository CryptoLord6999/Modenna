from pathlib import Path
import sys
ROOT=Path(__file__).resolve().parents[2]
source=(ROOT/'unity/templates/index.html').read_text(encoding='utf-8')
start=source.index('const PACK=')+len('const PACK=')
end=source.index(';\nconst labels=',start)
editor=Path(__file__).with_name('editor.html').read_text(encoding='utf-8')
assert editor.count('/*PACK*/')==1
target=Path(sys.argv[1]) if len(sys.argv)>1 else Path(__file__).with_name('index.html')
target.write_text(editor.replace('/*PACK*/',source[start:end]),encoding='utf-8')
