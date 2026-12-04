from pathlib import Path
import sys
root=Path(__file__).resolve().parent
repo=root.parents[1]
source=(repo/'unity/templates/index.html').read_text(encoding='utf-8')
css=(root/'enhancement.css').read_text(encoding='utf-8')
js=(root/'enhancement.js').read_text(encoding='utf-8')
assert source.count('</head>')==1 and source.count('</script></body></html>')==1
out=source.replace('</head>','<style>'+css+'</style></head>').replace('</script></body></html>','</script><script>'+js+'</script></body></html>')
Path(sys.argv[1] if len(sys.argv)>1 else root/'editor.html').write_text(out,encoding='utf-8')
