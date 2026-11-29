"""Export real implementation excerpts; no model requests or source-repo writes."""
import argparse
import ast
import hashlib
import json
import subprocess
from pathlib import Path

parser = argparse.ArgumentParser()
parser.add_argument('source', type=Path)
parser.add_argument('--verified-remote-commit', help='Commit already checked against the remote; this command makes no network verification')
args = parser.parse_args()
root = Path(__file__).resolve().parents[1]
source_path = 'movie2song/curated_evaluation.py'
source = (args.source / source_path).read_text(encoding='utf-8')
exporter_path = 'scripts/export-movie2song-research.py'
exporter = (root / exporter_path).read_text(encoding='utf-8')
git = ['git', '-c', f'safe.directory={args.source.as_posix()}', '-C', str(args.source)]
commit = subprocess.check_output(git + ['rev-parse', 'HEAD'], text=True).strip()
blob = subprocess.check_output(git + ['rev-parse', f'{commit}:{source_path}'], text=True).strip()
committed = subprocess.check_output(git + ['show', f'{commit}:{source_path}']).decode('utf-8')
clean = source.replace('\r\n', '\n') == committed.replace('\r\n', '\n')
repo = 'https://github.com/woaiwuzehe/movie2song'
verified = clean and args.verified_remote_commit == commit

def excerpt(text, start, end, **metadata):
    lines = text.splitlines()
    first = next(i for i, line in enumerate(lines) if line.startswith(start))
    last = next(i for i in range(first, len(lines)) if lines[i].startswith(end))
    code = '\n'.join(lines[first:last + 1])
    return dict(**metadata, start_line=first + 1, end_line=last + 1, code=code,
                code_sha256=hashlib.sha256(code.encode()).hexdigest())

mapping = excerpt(source, 'def answer(value):', '    raise ValueError(f\'Unexpected annotation',
                  title='Fixed survey letters → song IDs', path=source_path, function='answer', version=commit)
validity = excerpt(source, '            selected=[r for r in rows', "            votes=Counter(r['choice'] for r in usable)",
                   title='Human response validity', path=source_path, function='evaluate_case_study', version=commit)
joint = excerpt(exporter, '    transitions = None',
                '        joint = dict(matching=matching,denominator=denominator)',
                title='Exploratory paired agreement', path=exporter_path,
                function='Module-level paired export block (no standalone function)',
                version='Homepage exporter · SHA-256 ' + hashlib.sha256(exporter.encode()).hexdigest())
for item in [mapping, validity]:
    item['url'] = f'{repo}/blob/{commit}/{source_path}#L{item["start_line"]}-L{item["end_line"]}' if verified else repo
    item['function_signature'] = 'def answer(value):' if item is mapping else 'def evaluate_case_study(rows,sources,results,output):'
pipeline_path = 'movie2song/pipeline.py'
pipeline_source = (args.source / pipeline_path).read_text(encoding='utf-8') if (args.source / pipeline_path).is_file() else None
pipeline = None
if pipeline_source:
    pipeline_sha = hashlib.sha256(pipeline_source.encode()).hexdigest()
    function=next(n for n in ast.parse(pipeline_source).body if isinstance(n,ast.FunctionDef) and n.name=='run_pipeline')
    signature='\n'.join(pipeline_source.splitlines()[function.lineno-1:function.body[0].lineno-1])
    flow = excerpt(pipeline_source, '            rewrite=engine.rewrite(scene,mode)',
                   '            ranking=engine.rerank(scene,mode,ordered,songs);',
                   title='Rewrite → retrieve → rerank',path=pipeline_path,function='run_pipeline',
                   function_signature=signature,
                   version='Local ML source · SHA-256 '+pipeline_sha,location='ml-local',published=False)
    core_path='movie2song/core.py'
    core_source=(args.source/core_path).read_text(encoding='utf-8')
    ranking_check=excerpt(core_source, '    def check(self, candidates):', '        return self',
                          title='Candidate IDs stay an exact permutation',path=core_path,function='Ranking.check',
                          function_signature='def check(self, candidates):',version=commit)
    core_at_commit=subprocess.run(git+['show',f'{commit}:{core_path}'],capture_output=True)
    core_verified=verified and core_at_commit.returncode==0 and core_at_commit.stdout.decode('utf-8').replace('\r\n','\n')==core_source.replace('\r\n','\n')
    ranking_check.update(published=core_verified,url=f'{repo}/blob/{commit}/{core_path}#L{ranking_check["start_line"]}-L{ranking_check["end_line"]}' if core_verified else repo)
    pipeline=dict(source_url=repo,published=False,source_sha256=pipeline_sha,
                  note='The bounded runner is a local, unpushed ML change. The original Engine validation is in the verified remote commit. No new model request is made to display this code.',
                  snippets=[flow,ranking_check])
payload = dict(schema_version=1, repository=repo, repository_private=True,
               remote_commit=commit if verified else None, local_commit=commit,
               remote_verified=verified, tracked_source_matches_commit=clean,
               verification=f'Authenticated GitHub Contents API; remote blob {blob} matched pinned commit' if verified else 'Not verified for this export',
               implementation_url=mapping['url'],
               distinction='The ML repository supplies mapping, validity and the original strict consensus metric. Exploratory paired agreement is exported by the homepage script, not implemented in that ML commit.',
               snippets=[joint,mapping,validity],pipeline=pipeline)
destination = root / 'public/movie2song/implementation.json'
destination.write_text(json.dumps(payload, ensure_ascii=False, indent=2) + '\n', encoding='utf-8')
total=len(payload['snippets'])+len((pipeline or {}).get('snippets',[]))
print(f'Exported {total} exact source excerpts; original remote sources verified: {verified}; bounded pipeline remains local.')
