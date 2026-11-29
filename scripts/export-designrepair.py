"""Read-only, allowlisted portfolio export. Never imports/runs the research code."""
import argparse, hashlib, json, re, shutil, xml.etree.ElementTree as ET
from pathlib import Path

def digest(p): return hashlib.sha256(p.read_bytes()).hexdigest()
def load(p): return json.loads(p.read_text(encoding='utf-8'))
def safe_svg(p):
    raw=p.read_text(encoding='utf-8')
    if re.search(r'<!DOCTYPE|<!ENTITY|<\?|url\s*\(|(?:https?:|data:|javascript:)',raw.replace('http://www.w3.org/2000/svg',''),re.I):raise ValueError('Unsafe SVG declaration or resource')
    tree=ET.fromstring(raw)
    if tree.tag!='{http://www.w3.org/2000/svg}svg':raise ValueError('Unexpected SVG namespace')
    allowed={'svg','rect','circle','text'}
    attrs={'viewBox','id','x','y','width','height','fill','cx','cy','r','font-size','font-family'}
    for node in tree.iter():
        if node.tag.split('}')[-1] not in allowed:raise ValueError('Unexpected SVG element')
        if set(node.attrib)-attrs:raise ValueError('Unexpected SVG attribute')
        if len(node)!=0 and node is not tree:raise ValueError('Nested shape')
    if tree.get('viewBox')!='0 0 320 240':raise ValueError('Inconsistent SVG viewport')

def export(source,destination):
    r=source.resolve();destination.mkdir(parents=True,exist_ok=True)
    provenance={}
    def read(relative):
        p=r/relative;provenance[relative]=digest(p);return load(p)
    cases=read('artifacts/dev/cases.json')
    rows=[json.loads(line) for line in (r/'artifacts/stage-3/v2/smoke-eval/results.jsonl').read_text().splitlines()]
    provenance['artifacts/stage-3/v2/smoke-eval/results.jsonl']=digest(r/'artifacts/stage-3/v2/smoke-eval/results.jsonl')
    config=read('artifacts/stage-3/v2/smoke/run-config.json')
    selections=[('dev-1003-align','Alignment',True),('dev-1004-spacing','Edge spacing',False),('dev-1005-overlap','Overlap repair',True),('dev-1007-compound','Compound edit',False)]
    output=[]
    for case_id,label,model in selections:
        c=next(c for c in cases if c['case_id']==case_id)
        directory=f'artifacts/dev/{case_id}'
        before=f'{directory}/before.svg';before_png=f'{directory}/before.png'
        if model:
            row=next(x for x in rows if x['case_id']==case_id and x['group']=='adapter' and x['round']==1)
            if not row['operation_task_success']:raise ValueError('Selected model case did not pass')
            directory=f'artifacts/stage-3/v2/smoke-eval/adapter/{case_id}/round-1'
            before=f'{directory}/input.svg'
            if ET.tostring(ET.parse(r/before).getroot())!=ET.tostring(ET.fromstring(c['svg'])):raise ValueError('Saved model input differs from developer case')
            after=f'{directory}/output.svg';after_png=f'{directory}/output.png';ops=read(f'{directory}/parsed.json')['command']
            if ET.tostring(ET.parse(r/after).getroot())!=ET.tostring(ET.fromstring(row['state'])):raise ValueError('Saved SVG differs from model result state')
            if ops!=row['parsed_output']:raise ValueError('Operations/result mismatch')
            evaluation=row['evaluation'];kind='model';source_label='Direct smoke adapter · NF4';run=f'{directory}/result.json'
        else:
            after=f'{directory}/after.svg';after_png=f'{directory}/after.png';ops=read(f'{directory}/operations.json')
            report=read(f'{directory}/report.json');evaluation=report
            if ops!=c['reference']:raise ValueError('Reference operations mismatch')
            if not evaluation.get('success',report.get('success',False)):raise ValueError('Reference did not pass')
            kind='reference';source_label='Reference solution';run=f'{directory}/report.json'
        assets={}
        for name,relative in [('before_svg',before),('after_svg',after),('before_png',before_png),('after_png',after_png)]:
            src=r/relative
            if src.suffix=='.svg':safe_svg(src)
            filename=f'{case_id}-{name.replace("_","-")}{src.suffix}'
            shutil.copyfile(src,destination/filename);assets[name]=filename;provenance[relative]=digest(src)
        provenance[run]=digest(r/run)
        output.append({'id':case_id,'label':label,'request':c['request'],'kind':kind,'source_label':source_label,'model':config['model'] if model else None,'precision':'NF4' if model else None,'run_source':run,'operations':ops,'success':True,'protected_changes':evaluation.get('protected_changes',[]),'assets':assets})
    strict=read('artifacts/stage-2/summary.json');fenced=read('artifacts/stage-2-fence/summary.json')
    baseline=[]
    for method in ['basic','optimized']:
        baseline.append({'method':method.title(),'cases':strict[method]['first_attempts'],'strict_json':strict[method]['single_round']['json_valid']['numerator'],'fence_success':fenced[method]['single_round']['success']['numerator'],'final_success':fenced[method]['up_to_two_final_state']['success']['numerator']})
    smoke=read('artifacts/stage-3/v2/smoke-eval/summary.json')
    direct=read('artifacts/stage-4/training/direct/metrics.json')
    mixed_path=r/'artifacts/stage-4/training/feedback-mixed/metrics.json'
    mixed=read('artifacts/stage-4/training/feedback-mixed/metrics.json') if mixed_path.exists() else None
    for relative in ['reports/stage-2.md','reports/stage-3.md','reports/stage-4.md']:
        provenance[relative]=digest(r/relative)
    result={'schema_version':1,'model':config['model'],'revision':config['revision'],'year':None,'cases':output,'baseline':baseline,'smoke':[{'method':'NF4 base','cases':smoke['base']['single']['cases'],'strict_json':smoke['base']['single']['strict_format_compliant'],'success':smoke['base']['single']['operation_task_success']},{'method':'Direct smoke adapter','cases':smoke['adapter']['single']['cases'],'strict_json':smoke['adapter']['single']['strict_format_compliant'],'success':smoke['adapter']['single']['operation_task_success']}],'stage4':{'status':'In progress','direct_training_complete':(r/'artifacts/stage-4/training/direct/adapter/adapter_config.json').exists(),'direct_optimizer_steps':direct['global_step'],'direct_input_tokens':direct['input_tokens'],'direct_supervised_tokens':direct['supervised_tokens'],'mixed_completion_verified':mixed is not None,'mixed_optimizer_steps':mixed.get('global_step') if mixed else None,'checkpoint_selection':'Not completed in the reviewed report','held_out_evaluation':'Not completed in the reviewed report','human_review':'No submitted records in the reviewed report'},'sources':provenance,'note':'Only selected public case assets and aggregate metrics. No weights, training datasets or human review records. SVG code and text are model inputs; images are previews, not model inputs.'}
    encoded=json.dumps(result,ensure_ascii=False,indent=2)+'\n'
    if re.search(r'[A-Z]:[\\/]|sk-[\w-]{20,}',encoded):raise ValueError('Private path or key in public snapshot')
    (destination/'designrepair-preview.json').write_text(encoded,encoding='utf-8')
    print('Exported 4 checked cases and aggregate results. Research repository was read only.')

if __name__=='__main__':
    p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--destination',type=Path,default=Path('public/designrepair'));a=p.parse_args();export(a.source,a.destination)
