"""Build a self-contained HTML from the current game source."""
import argparse
import base64
import json
import re
from pathlib import Path
ROOT = Path(__file__).resolve().parents[1]
def build():
    manifest = json.loads((ROOT/'assets/manifest.json').read_text())
    html = (ROOT/'src/index.html').read_bytes().decode('utf-8')
    css = (ROOT/'src/style.css').read_bytes().decode('utf-8')
    js = (ROOT/'src/game.js').read_bytes().decode('utf-8')
    types = {'.png':'image/png','.webp':'image/webp','.mp3':'audio/mpeg','.gif':'image/gif','.mp4':'video/mp4'}
    for asset in manifest['assets']:
        path = asset['path']
        mime = types.get(Path(path).suffix)
        if not mime or '../'+path not in js:
            continue
        raw = (ROOT/path).read_bytes()
        payload = base64.b64encode(raw).decode('ascii')
        js = js.replace('../'+path, f'data:{mime};base64,{payload}')
    unresolved = sorted(set(re.findall(r'\.\./assets/[^"\'\s]+', js)))
    if unresolved:
        raise ValueError('Assets absent from offline manifest: ' + ', '.join(unresolved))
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    html=html.replace('<script src="game.js"></script>','<script>'+js+'</script>')
    return html.encode('utf-8')
if __name__ == '__main__':
    p=argparse.ArgumentParser()
    p.add_argument('--output', default=str(ROOT/'dist/streets-of-chain-test05.html'))
    args=p.parse_args()
    out=Path(args.output)
    out.parent.mkdir(parents=True,exist_ok=True)
    out.write_bytes(build())
    print(out)
