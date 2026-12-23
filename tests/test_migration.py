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
    def test_exact_offline_baseline(self):
        self.assertEqual(build(),(ROOT/'archive/builds/streets_of_chain_test_04_marimba.html').read_bytes())
    def test_preserve_old_paths(self):
        for p in (ROOT/'archive/builds').glob('*.html'):
            self.assertEqual(p.read_bytes(),(ROOT/p.name).read_bytes())
    def test_javascript_syntax(self):
        if not shutil.which('node'):
            self.skipTest('Node not available')
        subprocess.run(['node','--check',str(ROOT/'src/game.js')],check=True)
if __name__=='__main__':
    unittest.main()
