"""Export a small, allowlisted recorded-run view. No raw chats, config or ZIPs."""
import argparse,hashlib,json,re
from datetime import datetime
from pathlib import Path

def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def load(p):return json.loads(p.read_text(encoding='utf-8'))
def number_of_tests(text):
    match=re.search(r'Ran (\d+) test',text);return int(match.group(1)) if match else None
def records(p):return [json.loads(line) for line in p.read_text(encoding='utf-8').splitlines() if line.strip()]

def replay(rows):
    events=[];start=datetime.fromisoformat(rows[0]['timestamp']);tools={}
    for row in rows:
        name=row['event'];category=title=detail=None
        if name=='goal_created':category,title,detail='goal','Goal created',row['status']['original']
        elif name=='tool_call':
            tool=row.get('name');args=row.get('args') or {};tools[tool]=args
            if tool=='write':category,title,detail='edit','Write '+args.get('path','file'),'The runtime dispatched a file write. This is a recorded event, not a browser action.'
            elif tool=='test':category,title,detail='test','Run workspace tests','The fixed unittest command was dispatched against this workspace version.'
            else:category,title,detail='tool','Tool · '+str(tool),'Read-only review context.' if row.get('mode')=='review' else 'Runtime-dispatched workspace tool.'
        elif name=='tool_result':
            tool=row.get('tool');status=row.get('status','unknown')
            category='test' if tool=='test' else 'edit' if tool=='write' else 'tool'
            title=f'{tool} → {status}'
            count=number_of_tests(row.get('output',''))
            detail=f'{count} tests reported; status {status}.' if count is not None else 'Recorded tool result: '+status+'.'
        elif name=='verification':category,title,detail='review','Completion review '+('accepted' if row.get('accepted') else 'rejected'),row.get('reason') or 'The same configured model, in a fresh read-only context, accepted the cited evidence.'
        elif name=='compression':category,title,detail='context','Context compacted','Conversation history was shortened; goal state and the evidence ledger were retained.'
        elif name=='stop':category,title,detail='status','Agent state → '+row['state'],row.get('reason','')
        if category:
            events.append({'id':len(events)+1,'category':category,'title':title,'detail':detail,'seconds':round((datetime.fromisoformat(row['timestamp'])-start).total_seconds(),3),'goal_version':row.get('version')})
    return events

def export(source,fake,destination):
    old=source/'sample-output/real-openai-07';rows=records(old/'trace.jsonl');summary=next(r for r in reversed(rows) if r['event']=='summary')
    meta=load(old/'run.json');current=load(source/'sample-output/current-validation.json');manual_dir=source/current['manual_directory']
    manual=load(manual_dir/'run.json');extra=load(manual_dir/'independent-regression.json');manual_tests=(manual_dir/'tests.txt').read_text(encoding='utf-8')
    scripted_path=fake/'test_h_passing_old_tests_cannot_verify_new_code.jsonl';scripted=records(scripted_path)
    # Keep the original first session if this acceptance fixture was rerun/appended.
    first=scripted[0]['session'];scripted=[r for r in scripted if r['session']==first]
    result={'schema_version':1,'history':{'name':'real-openai-07','run_id':summary['session'],'kind':'Historical real model run','model':meta['model'],'assessment':'Agent declared complete; subsequent inspection found a regression in preserved behavior.','agent_state':summary['status']['state'],'stats':{k:summary[k] for k in ['goal_turns','model_calls','tool_calls','elapsed_seconds','compactions']},'events':replay(rows),'source':'sample-output/real-openai-07/trace.jsonl','trace_sha256':sha(old/'trace.jsonl'),'diff_sha256':sha(old/'final.diff')},'manual':{'run_id':manual['run_id'],'kind':'Manual compatibility repair — not autonomous agent output','source':current['manual_directory'],'historical_original_suite':manual['historical_original_suite_recheck'],'current_suite':manual['current_suite'],'current_tests':number_of_tests(manual_tests),'original_csv_test_preserved':manual['original_csv_test_preserved'],'extended_suite':extra['status'],'extended_tests':number_of_tests(extra['output']),'model_calls':0},'scripted':{'kind':'Scripted-model acceptance test','source':'tests/test_acceptance.py::test_h_passing_old_tests_cannot_verify_new_code','run_id':first,'state':next(r for r in reversed(scripted) if r['event']=='stop')['state'],'events':replay(scripted),'trace_sha256':sha(scripted_path)},'new_real':{'state':'Not run','reason':'Additional outbound-data approval required; no new model request was made.','prepared':True,'budget':40,'deadline_seconds':360},'runtime':{'language':'Python standard library','mode':'Single-user CLI','review':'Fresh context, same configured model','cross_process_recovery':False,'security_sandbox':False,'offline_tests':current['offline_tests']}}
    text=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    if re.search(r'\b[A-Z]:[\\/]|sk-(?:proj-)?[\w-]{16,}|Bearer\s+[A-Za-z0-9_-]{12,}',text):raise ValueError('Unsafe public export')
    destination.mkdir(parents=True,exist_ok=True);(destination/'goal-mode-preview.json').write_text(text,encoding='utf-8')
    print('Exported recorded historical events, scripted counterexample and manual validation only; no raw requests/config/chat copied.')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--fake',type=Path,required=True);p.add_argument('--destination',type=Path,default=Path('public/goal-mode'));a=p.parse_args();export(a.source,a.fake,a.destination)
