"""Extract public code excerpts from the committed scripted demo, without running it."""
import argparse
import ast
import difflib
import hashlib
import json
from pathlib import Path
import subprocess


def public_code(source, commit):
    command=['git','-C',str(source),'-c',f'safe.directory={source.as_posix()}']
    raw=subprocess.check_output(command+['show',f'{commit}:examples/walkthrough.py'])
    tree=ast.parse(raw.decode('utf8'))
    model=next(node for node in tree.body if isinstance(node,ast.ClassDef) and node.name=='ScriptedModel')
    init=next(node for node in model.body if isinstance(node,ast.FunctionDef) and node.name=='__init__')
    actions=ast.literal_eval(next(node.value.args[0] for node in init.body if isinstance(node,ast.Assign)))
    demo=next(node for node in tree.body if isinstance(node,ast.AsyncFunctionDef) and node.name=='demonstrate')
    original=next(ast.literal_eval(node.value) for node in ast.walk(demo) if isinstance(node,ast.Assign) and any(isinstance(target,ast.Name) and target.id=='original' for target in node.targets))
    app=next(ast.literal_eval(node.args[0]) for node in ast.walk(demo) if isinstance(node,ast.Call) and isinstance(node.func,ast.Attribute) and node.func.attr=='write_text' and isinstance(node.func.value,ast.BinOp) and isinstance(node.func.value.right,ast.Constant) and node.func.value.right.value=='app.py')
    before={'app.py':app,'tests/test_app.py':original}
    reads=[{'path':action['args']['path'],'content':before[action['args']['path']]} for action in actions if action.get('tool')=='read']
    edits=[]
    for action in actions:
        if action.get('tool')!='write':continue
        name=action['args']['path'];after=action['args']['content'];old=before.get(name,'')
        edits.append({'path':name,'diff':''.join(difflib.unified_diff(old.splitlines(True),after.splitlines(True),fromfile='a/'+name,tofile='b/'+name))})
    return {'schema_version':1,'source_commit':commit,'source':'examples/walkthrough.py','source_sha256':hashlib.sha256(raw).hexdigest(),'inspected_files':reads,'edits':edits}


if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--source',type=Path,required=True)
    parser.add_argument('--output',type=Path,default=Path('public/goal-mode/walkthrough-code.json'))
    args=parser.parse_args()
    commit=subprocess.check_output(['git','-C',str(args.source),'-c',f'safe.directory={args.source.as_posix()}','rev-parse','HEAD'],text=True).strip()
    args.output.write_text(json.dumps(public_code(args.source,commit),indent=2)+'\n',encoding='utf8')
    print('Extracted committed scripted-demo code from '+commit)
