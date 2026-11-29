import importlib.util,json,tempfile,unittest,xml.etree.ElementTree as ET
from pathlib import Path
ROOT=Path(__file__).resolve().parents[1]
spec=importlib.util.spec_from_file_location('export_designrepair',ROOT/'scripts/export-designrepair.py')
module=importlib.util.module_from_spec(spec);spec.loader.exec_module(module)

class ExportTests(unittest.TestCase):
    def test_public_snapshot_has_real_disjoint_sources(self):
        d=json.loads((ROOT/'public/designrepair/designrepair-preview.json').read_text(encoding='utf-8'))
        self.assertEqual([c['kind'] for c in d['cases']],['model','reference','model','reference'])
        for c in d['cases']:
            self.assertTrue(c['success']);self.assertEqual(c['protected_changes'],[])
            for field,asset in c['assets'].items():
                p=ROOT/'public/designrepair'/asset
                self.assertTrue(p.is_file())
                if field.endswith('svg'):module.safe_svg(p)
        self.assertEqual([(r['strict_json'],r['fence_success'],r['cases']) for r in d['baseline']],[(0,12,20),(0,12,20)])
        self.assertEqual([(r['strict_json'],r['success'],r['cases']) for r in d['smoke']],[(0,2,6),(6,4,6)])
        self.assertEqual(d['stage4']['direct_optimizer_steps'],125)
        self.assertFalse(d['stage4']['mixed_completion_verified'])
        text=json.dumps(d);self.assertNotRegex(text,r'[A-Z]:[\\/]')
        self.assertFalse(any(p.suffix in ['.safetensors','.bin','.jsonl'] for p in (ROOT/'public/designrepair').iterdir()))

    def test_dangerous_svg_is_rejected(self):
        for body in ['<script>alert(1)</script>','<rect onclick="alert(1)"/>','<image href="https://example.com/x"/>','<foreignObject/>']:
            with self.subTest(body=body),tempfile.TemporaryDirectory() as directory:
                p=Path(directory)/'unsafe.svg';p.write_text('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 320 240">'+body+'</svg>',encoding='utf-8')
                with self.assertRaises(ValueError):module.safe_svg(p)

if __name__=='__main__':unittest.main()
