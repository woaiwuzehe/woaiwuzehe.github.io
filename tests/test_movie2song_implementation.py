"""Offline checks against exact published excerpts; synthetic answers only."""
import ast
import hashlib
import json
import sys
import textwrap
import unittest
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SOURCE = Path(sys.argv.pop(1)) if len(sys.argv) > 1 else Path('E:/book-2-song')
sys.path.insert(0, str(SOURCE))
from movie2song.curated_evaluation import answer
from movie2song.ab import CURATED_PAIR, EQUAL

SNAPSHOT = json.loads((ROOT / 'public/movie2song/implementation.json').read_text(encoding='utf-8'))
exporter = (ROOT / 'scripts/export-movie2song-research.py').read_text(encoding='utf-8')
classify_node = next(n for n in ast.parse(exporter).body if isinstance(n, ast.FunctionDef) and n.name == 'classify')
scope = {'answer': answer, 'EQUAL': EQUAL}
exec(ast.get_source_segment(exporter, classify_node), scope)
classify = scope['classify']

def row(person, dimension, raw, listened=True):
    return dict(annotator=person, scene_id='synthetic', dimension=dimension,
                raw_choice=raw, choice=answer(raw), listened_both=str(listened))

def paired(rows, predictions):
    from collections import Counter
    scope = dict(rows=rows, people={r['annotator'] for r in rows}, sid='synthetic',
                 song_ids=list(CURATED_PAIR), classify=classify, Counter=Counter,
                 results={'synthetic': predictions})
    exec(textwrap.dedent(SNAPSHOT['snippets'][0]['code']), scope)
    return scope['joint']

class ImplementationTests(unittest.TestCase):
    def test_exact_source_excerpts(self):
        for item in SNAPSHOT['snippets'] + SNAPSHOT.get('pipeline',{}).get('snippets',[]):
            root = SOURCE if item['path'].startswith('movie2song/') else ROOT
            lines = (root / item['path']).read_text(encoding='utf-8').splitlines()
            actual = '\n'.join(lines[item['start_line']-1:item['end_line']])
            self.assertEqual(actual, item['code'])
            self.assertEqual(hashlib.sha256(actual.encode()).hexdigest(), item['code_sha256'])
        if SNAPSHOT.get('pipeline'):
            flow=SNAPSHOT['pipeline']['snippets'][0]
            for operation in ['engine.rewrite','engine.embed','cosine_order','engine.rerank']:
                self.assertIn(operation,flow['code'])
            if not flow['published']:
                self.assertNotIn('/blob/',flow.get('url',''))

    def test_song_ids_ignore_display_order(self):
        for display_order in [CURATED_PAIR, tuple(reversed(CURATED_PAIR))]:
            self.assertEqual(display_order[display_order.index(answer('A'))], CURATED_PAIR[0])
            self.assertEqual(answer('B'), CURATED_PAIR[1])

    def test_unable_blank_equal_and_listening_are_distinct(self):
        self.assertEqual(classify(row('fixture','story','无法判断')), 'unable_to_judge')
        self.assertEqual(classify(row('fixture','story','')), 'missing')
        self.assertEqual(classify(row('fixture','story','一样合适')), 'equal')
        self.assertEqual(classify(row('fixture','feeling','A',False)), 'not_listened')
        self.assertEqual(classify(row('fixture','story','A',False)), CURATED_PAIR[0])

    def test_joint_agreement_uses_paired_answers_not_product(self):
        rows = [row('one','story','A'),row('one','feeling','B'),row('two','story','B'),row('two','feeling','A')]
        self.assertEqual(paired(rows,dict(story={'choice':CURATED_PAIR[0]},feeling={'choice':CURATED_PAIR[0]})),dict(matching=0,denominator=2))
        self.assertEqual(paired(rows,dict(story={'choice':CURATED_PAIR[0]},feeling={'choice':CURATED_PAIR[1]})),dict(matching=1,denominator=2))

    def test_model_equal_missing_and_invalid_human_denominators(self):
        rows = [row('one','story','A'),row('one','feeling','B'),row('two','story',''),row('two','feeling','A')]
        for predictions in [dict(story={'choice':EQUAL},feeling={'choice':CURATED_PAIR[1]}),dict(feeling={'choice':CURATED_PAIR[1]})]:
            self.assertEqual(paired(rows,predictions),dict(matching=0,denominator=1))

if __name__ == '__main__':
    unittest.main()
