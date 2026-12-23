"""Build a self-contained HTML from the editable TEST 04 source."""
import argparse
import base64
import json
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def build():
    manifest = json.loads((ROOT/'assets/manifest.json').read_text())
    html = (ROOT/'src/index.html').read_bytes().decode('utf-8')
    css = (ROOT/'src/style.css').read_bytes().decode('utf-8')
    js = (ROOT/'src/game.js').read_bytes().decode('utf-8')
    types = {'.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg'}
    for asset in manifest['assets']:
        if asset['kind'] != 'embedded TEST 04':
            continue
        path=asset['path']
        raw=(ROOT/path).read_bytes()
        mime=types[Path(path).suffix]
        js=js.replace('../'+path, 'data:'+mime+';base64,'+base64.b64encode(raw).decode('ascii'))
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    html=html.replace('<script src="game.js"></script>','<script>'+js+'</script>')
    return html.encode('utf-8')
if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output', default=str(ROOT/'dist/streets-of-chain-test04.html'))
    args=p.parse_args()
    out=Path(args.output)
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(build())
    print(out)
