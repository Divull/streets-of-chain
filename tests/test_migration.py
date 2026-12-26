import base64
import hashlib
import json
import shutil
import subprocess
import sys
import unittest
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT/'tools'))
from build_offline import build
class MigrationTests(unittest.TestCase):
    def test_asset_integrity(self):
        manifest=json.loads((ROOT/'assets/manifest.json').read_text())
        for a in manifest['assets']:
            with self.subTest(path=a['path']):
                b=(ROOT/a['path']).read_bytes()
                self.assertEqual(len(b),a['bytes'])
                self.assertEqual(hashlib.sha256(b).hexdigest(),a['sha256'])
    def test_archived_baseline_checksum(self):
        manifest = json.loads((ROOT/'assets/manifest.json').read_text())
        baseline = ROOT/'archive/builds'/manifest['baseline_file']
        self.assertEqual(hashlib.sha256(baseline.read_bytes()).hexdigest(), manifest['baseline_sha256'])
    def test_current_build_is_self_contained(self):
        html = build()
        self.assertNotIn(b'../assets/', html)
        self.assertNotIn(b'<script src="game.js">', html)
        self.assertNotIn(b'href="style.css"', html)
        self.assertIn(b'data:audio/mpeg;base64,', html)
        voice=(ROOT/'assets/music/Fight_Announcer_Original.mp3').read_bytes()
        self.assertIn(b'const fightVoiceSrc="data:audio/mpeg;base64,'+base64.b64encode(voice)+b'";',html)
        self.assertIn(b'data:image/webp;base64,', html)
    def test_preserve_old_paths(self):
        for p in (ROOT/'archive/builds').glob('*.html'):
            self.assertEqual(p.read_bytes(),(ROOT/p.name).read_bytes())
    def test_javascript_syntax(self):
        if not shutil.which('node'):
            self.skipTest('Node not available')
        subprocess.run(['node','--check',str(ROOT/'src/game.js')],check=True)
if __name__=='__main__':
    unittest.main()
