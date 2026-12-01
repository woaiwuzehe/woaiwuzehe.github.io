"""Copy allowlisted public Goal Mode evidence; never load a model or private trace."""
import argparse
import json
from pathlib import Path
import re
import subprocess
import tempfile
import os
from goal_walkthrough import public_code

def sync(source,destination,evidence,walkthrough=Path('evidence/walkthrough-2026-11-30/walkthrough.json')):
    folder=(source/evidence).resolve()
    if not folder.is_relative_to(source.resolve()):raise ValueError('Evidence must stay inside source repository')
    payload=json.loads((folder/'evidence.json').read_text(encoding='utf8'))
    if payload.get('schema_version')!=2 or payload['validation']['status']!='passed':raise ValueError('Successful schema-2 validation required')
    commit=subprocess.check_output(['git','-c',f'safe.directory={source.as_posix()}','rev-parse','HEAD'],cwd=source,text=True).strip()
    if not re.fullmatch('[a-f0-9]{40}',commit):raise ValueError('Expected committed source version')
    tracked=subprocess.check_output(['git','-c',f'safe.directory={source.as_posix()}','show',f'{commit}:src/session.py'],cwd=source,text=True)
    line=next(i for i,text in enumerate(tracked.splitlines(),1) if text.startswith('    def verify('))
    payload['source_commit']=commit
    payload['implementation_url']=f'https://github.com/woaiwuzehe/goal-mode/blob/{commit}/src/session.py#L{line}'
    files={'goal-mode-preview.json':(json.dumps(payload,ensure_ascii=False,indent=2)+'\n').encode(),
           'historical.diff':(folder/'historical.diff').read_bytes(),'manual-repair.diff':(folder/'manual-repair.diff').read_bytes()}
    walk_path=(source/walkthrough).resolve()
    if not walk_path.is_relative_to(source.resolve()):raise ValueError('Walkthrough must stay inside source repository')
    walk=json.loads(walk_path.read_text(encoding='utf8'))
    if walk.get('schema_version')!=1 or walk.get('state')!='complete' or walk.get('api_calls')!=0 or not walk.get('original_test_unchanged'):raise ValueError('Verified offline walkthrough required')
    walk['source_commit']=commit
    files['walkthrough.json']=(json.dumps(walk,ensure_ascii=False,indent=2)+'\n').encode()
    files['walkthrough-code.json']=(json.dumps(public_code(source,commit),indent=2)+'\n').encode()
    for name,raw in files.items():
        if re.search(rb'\b[A-Za-z]:[\\/]|sk-(?:proj-)?[\w-]{16,}|Bearer\s+[\w-]{12,}',raw):raise ValueError('Unsafe public artifact: '+name)
    destination.mkdir(parents=True,exist_ok=True)
    previous={name:(destination/name).read_bytes() if (destination/name).exists() else None for name in files}
    try:
        for name,raw in files.items():
            with tempfile.NamedTemporaryFile(dir=destination,delete=False) as stream:stream.write(raw);temporary=Path(stream.name)
            os.replace(temporary,destination/name)
    except Exception:
        for name,raw in previous.items():
            if raw is not None:(destination/name).write_bytes(raw)
            else:(destination/name).unlink(missing_ok=True)
        raise
    print('Synced five public artifacts from committed Goal Mode source '+commit)

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('--source',type=Path,required=True);parser.add_argument('--evidence',type=Path,default=Path('evidence/published-2026-11-30'));parser.add_argument('--destination',type=Path,default=Path('public/goal-mode'))
    parser.add_argument('--walkthrough',type=Path,default=Path('evidence/walkthrough-2026-11-30/walkthrough.json'))
    args=parser.parse_args();sync(args.source,args.destination,args.evidence,args.walkthrough)
