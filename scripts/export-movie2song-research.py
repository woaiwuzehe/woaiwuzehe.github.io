"""Read private source rows, publish aggregate counts only. Never copy worksheets/IDs.

Uses Movie2Song's own answer mapping and usability rule. Does not run any model.
The exploratory joins below are an explicitly post-collection analysis, separate
from the original unanimity/opposite-consensus metric, which is left untouched.
"""
import csv
import hashlib
import json
import sys
from collections import Counter
from pathlib import Path

source, exported, destination = map(Path, sys.argv[1:4])
sys.path.insert(0, str(source))
from movie2song.curated_evaluation import answer, SCENES
from movie2song.ab import CURATED_PAIR, EQUAL, canonical_hash

read = lambda p: json.loads(p.read_text(encoding='utf-8'))
sha = lambda p: hashlib.sha256(p.read_bytes()).hexdigest()
snapshot = read(exported / 'movie2song-preview.json')
report = read(source / 'artifacts/curated/evaluation/report.json')
private = source / 'annotations/curated-human/normalized_answers.csv'
manifest_path = source / 'annotations/curated-human/import_manifest.json'
song_ids = [s['song_id'] for s in snapshot['pair']]
if set(song_ids) != set(CURATED_PAIR):
    raise ValueError('Source workbook mapping and exported pair differ')

rows = None
if private.exists() and manifest_path.exists():
    rows = list(csv.DictReader(private.open(encoding='utf-8-sig', newline='')))
    manifest = read(manifest_path)
    for item in manifest['sources']:
        mapping = item['instructions'].get('A6', '')
        if 'A = 帰ろう' not in mapping or 'B = As It Was' not in mapping:
            raise ValueError('Unsupported fixed human A/B mapping')
    if canonical_hash(sorted(x['sha256'] for x in manifest['sources'])) != report['source_materials_hash']:
        raise ValueError('Human report and private import hashes differ')
    people = {r['annotator'] for r in rows}
    if len(rows) != len(people)*4 or len({(r['annotator'],r['scene_id'],r['dimension']) for r in rows}) != len(rows):
        raise ValueError('Incomplete or duplicate private answer rows')

def classify(row):
    raw = row['raw_choice'].strip()
    if raw == '无法判断': return 'unable_to_judge'
    if raw == '': return 'missing'
    selected = answer(raw)  # fixed A/B -> stable song IDs, from the source module
    if (row['choice'] or None) != selected:
        raise ValueError('Raw/normalized choice mismatch')
    if row['dimension']=='feeling' and row['listened_both'].lower()!='true': return 'not_listened'
    return 'equal' if selected==EQUAL else selected

results = {s['scene_id']:s['comparisons'].get(snapshot['default_method'], {}) for s in snapshot['scenes']}
if snapshot.get('case_study',{}).get('predictions_hash') != report['predictions_hash']:
    raise ValueError('Snapshot model predictions differ from the human report')
if canonical_hash(snapshot.get('case_study')) != canonical_hash(report):
    raise ValueError('Case-study report changed; re-run source export-preview before syncing the homepage')
states = song_ids + ['equal','unable_to_judge','missing','not_listened','unresolved']
scenes = []
for scene in snapshot['scenes']:
    sid = scene['scene_id']
    counts = []
    for dimension in ['story','feeling']:
        existing = next(x for x in report['counts'] if x['scene_id']==sid and x['dimension']==dimension)
        if rows is not None:
            selected = [r for r in rows if r['scene_id']==sid and r['dimension']==dimension]
            counted = Counter(classify(r) for r in selected)
            n = len(selected)
        else:
            counted = Counter({CURATED_PAIR[0]:existing['kaerou'],CURATED_PAIR[1]:existing['as_it_was'],'equal':existing['equally_fitting'],'unresolved':existing['missing']})
            n = existing['annotators']
        for state, legacy in [(CURATED_PAIR[0],'kaerou'),(CURATED_PAIR[1],'as_it_was'),('equal','equally_fitting')]:
            if counted[state]!=existing[legacy]: raise ValueError('Aggregate votes differ from source report')
        if sum(counted.values())!=n: raise ValueError('Count total mismatch')
        model = results[sid].get(dimension)
        choice = model.get('choice') if model else None
        if choice and choice != existing['model_choice']: raise ValueError('Model choice differs from source report')
        matching = counted.get(choice,0) if choice in song_ids else None
        if matching is not None and matching!=existing['votes_matching_model']: raise ValueError('Agreement differs from source report')
        counts.append(dict(dimension=dimension,total=n,votes={k:counted[k] for k in states},
            valid_answers=sum(counted[k] for k in song_ids+['equal']),
            agreement=dict(matching=matching,denominator=sum(counted[k] for k in song_ids),model_choice=choice)))
    transitions = None
    joint = None
    if rows is not None:
        paired = Counter()
        matching = denominator = 0
        for person in people:
            a = next(r for r in rows if r['annotator']==person and r['scene_id']==sid and r['dimension']=='story')
            b = next(r for r in rows if r['annotator']==person and r['scene_id']==sid and r['dimension']=='feeling')
            story, feeling = classify(a), classify(b)
            paired[story,feeling] += 1
            if story in song_ids and feeling in song_ids:
                denominator += 1
                matching += int(story==results[sid].get('story',{}).get('choice') and feeling==results[sid].get('feeling',{}).get('choice'))
        transitions = [dict(story=a,feeling=b,count=count) for (a,b),count in sorted(paired.items())]
        joint = dict(matching=matching,denominator=denominator)
    scenes.append(dict(scene_id=sid,counts=counts,transitions=transitions,joint_agreement=joint))

output = dict(schema_version=1,scope='Two-scene curated case study; not the formal 16-question pilot',
    participants=len(people) if rows is not None else report['annotators'],
    total_judgments=len(rows) if rows is not None else report['total_judgments'],
    valid_answers=sum(c['valid_answers'] for s in scenes for c in s['counts']),
    explicit_song_answers=sum(c['agreement']['denominator'] for s in scenes for c in s['counts']),
    fixed_human_mapping=dict(A=CURATED_PAIR[0],B=CURATED_PAIR[1]),scenes=scenes,
    analysis=dict(label='Post-collection exploratory agreement',
      rule='Per question: matching explicit song votes / all explicit song votes. Per scene: both choices matching / participants with explicit valid song choices in both dimensions. Same source listening-usability rule; ties, unable and blank are separate, excluded from these song-only denominators.',
      paired_scope='Combination counts within each scene only; no participant identifiers or cross-scene tracking are published.'),
    consensus=dict(eligible=report['eligible'],total=report['total_cases'],value=report['joint_accuracy'],status=report['metric_status']),
    limitations=report['limitations'],recording_comparability=report['recording_comparability'],
    provenance=dict(report_file='artifacts/curated/evaluation/report.json',report_sha256=sha(source/'artifacts/curated/evaluation/report.json'),
      normalized_answers_sha256=sha(private) if rows is not None else None,predictions_hash=report['predictions_hash'],
      export_snapshot_sha256=sha(exported/'movie2song-preview.json'),mapping_verified=rows is not None,
      exporter='scripts/export-movie2song-research.py',pairing_available=rows is not None))
destination.mkdir(parents=True,exist_ok=True)
(destination/'research-results.json').write_text(json.dumps(output,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps(dict(participants=output['participants'],valid_answers=output['valid_answers'],total=output['total_judgments'],
    states={s:sum(c['votes'][s] for scene in scenes for c in scene['counts']) for s in states},
    transitions=[dict(scene_id=s['scene_id'],combinations=s['transitions'],joint=s['joint_agreement']) for s in scenes]),ensure_ascii=False))
