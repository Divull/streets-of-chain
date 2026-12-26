"""One-request graphics build for poor connections; originals remain in assets."""
from pathlib import Path
import re,io,base64
from PIL import Image
ROOT=Path(__file__).resolve().parents[1]
def build():
    js=(ROOT/'src/game.js').read_text().replace('Test 05B r18','Test 05B r18 Lite')
    html=(ROOT/'src/index.html').read_text().replace('TEST 05B R18 ·','TEST 05B R18 LITE ·').replace('Test 05B r18','Test 05B r18 Lite')
    css=(ROOT/'src/style.css').read_text()
    srcs=sorted(set(re.findall(r'\.\./(assets/[^"\'\s]+)',js)))
    image_bytes=0
    for path in srcs:
        source=ROOT/path
        if source.suffix.lower() in ('.png','.webp','.gif'):
            im=Image.open(source).convert('RGBA')
            b=io.BytesIO()
            # Preserve each pixel dimension and alpha. Only transport encoding changes.
            if 'pavel/' in path or '/ui/' in path:
                im.save(b,'WEBP',lossless=True,method=3)
            else:
                im.save(b,'WEBP',quality=85,method=3,alpha_quality=100)
            raw=b.getvalue()
            if len(raw)>=source.stat().st_size:
                raw=source.read_bytes();mime={'.png':'image/png','.webp':'image/webp','.gif':'image/gif'}[source.suffix]
            else:mime='image/webp'
            image_bytes+=len(raw)
            js=js.replace('../'+path,'data:'+mime+';base64,'+base64.b64encode(raw).decode('ascii'))
        elif 'Fight_Announcer' in path:
            js=js.replace('../'+path,'data:audio/mpeg;base64,'+base64.b64encode(source.read_bytes()).decode('ascii'))
        else:js=js.replace('../'+path,'./'+path) # lazy-load soundtrack as separate files
    assert '../assets/' not in js
    html=html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>').replace('<script src="game.js"></script>','<script>'+js+'</script>')
    print('embedded visual bytes:',image_bytes)
    return html.encode('utf-8')
if __name__=='__main__':
    output=ROOT/'dist'/'lite.html';output.parent.mkdir(exist_ok=True);output.write_bytes(build());print(output,output.stat().st_size)
