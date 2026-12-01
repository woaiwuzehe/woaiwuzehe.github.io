import {useEffect,useRef,useState} from 'react';
import {siteUrl} from './site-paths';

export type Walkthrough={source_commit?:string;kind:string;task:string;source:string;basis:string;state:string;api_calls:number;current_tests:number;preserved_tests:number;original_test_unchanged:boolean;verification_accepted:boolean;events:unknown[];steps:{title:string;command:string;result:string}[]};
type Code={source_commit:string;source:string;source_sha256:string;inspected_files:{path:string;content:string}[];edits:{path:string;diff:string}[]};
const repo='https://github.com/woaiwuzehe/goal-mode';
export function GoalWalkthrough({data,error}:{data:Walkthrough|null;error:boolean}){
 const [index,setIndex]=useState(0),[code,setCode]=useState<Code|null>(null),[codeError,setCodeError]=useState(false),nav=useRef<HTMLOListElement>(null);
 useEffect(()=>{const controller=new AbortController();fetch(siteUrl('/goal-mode/walkthrough-code.json'),{signal:controller.signal}).then(r=>{if(!r.ok)throw Error();return r.json();}).then(setCode).catch(()=>{if(!controller.signal.aborted)setCodeError(true);});return()=>controller.abort();},[]);
 const step=data?.steps[index];
 const sourceUnavailable=<p role="status">{codeError?'Code excerpts unavailable; the saved result remains below.':'Loading saved source excerpts…'}</p>;
 function move(value:number,focus=false){setIndex(value);if(focus)nav.current?.querySelectorAll('button')[value]?.focus();}
 return <section className="project-window gm-walkthrough" aria-label="Deterministic goal walkthrough">
  <h3 className="window-bar">Deterministic demo · No model API</h3>
  <div className="gm-recording-body">
   <p className="gm-walk-task">Change a default value, keep the original test, add a regression test and document it.</p>
   {data&&step?<>
    <div className="gm-walk-layout">
     <nav aria-label="Walkthrough steps"><ol className="gm-terminal-steps" ref={nav}>{data.steps.map((item,i)=><li key={item.title}><button type="button" className="system-button" aria-current={index===i?'step':undefined} aria-controls="gm-walk-panel" onClick={()=>move(i)} onKeyDown={e=>{const keys:Record<string,number>={ArrowDown:(i+1)%data.steps.length,ArrowRight:(i+1)%data.steps.length,ArrowUp:(i+data.steps.length-1)%data.steps.length,ArrowLeft:(i+data.steps.length-1)%data.steps.length,Home:0,End:data.steps.length-1};if(e.key in keys){e.preventDefault();move(keys[e.key],true);}}}><span>{String(i+1).padStart(2,'0')}</span>{item.title}</button></li>)}</ol></nav>
     <div className="gm-walk-panel" id="gm-walk-panel" role="region" aria-label={step.title}>
      <h3>{step.title}</h3>
      <pre className="gm-walk-command"><code>{step.command}</code></pre>
      {index===0&&<p className="gm-walk-result"><strong>Received:</strong> {step.result}</p>}
      {index===1&&<>{code?code.inspected_files.map(file=><div key={file.path}><p className="gm-meta">{file.path}</p><pre><code>{file.content}</code></pre></div>):sourceUnavailable}<p>{step.result}</p></>}
      {index===2&&<>{code?<><pre aria-label="Recorded app.py before and after diff"><code>{code.edits.find(file=>file.path==='app.py')?.diff}</code></pre><details><summary>Test and documentation changes</summary>{code.edits.filter(file=>file.path!=='app.py').map(file=><pre key={file.path}><code>{file.diff}</code></pre>)}</details></>:sourceUnavailable}<p>{step.result}</p></>}
      {index===3&&<><dl className="gm-walk-test-results"><div><dt>Current suite</dt><dd>{data.current_tests} tests passed</dd></div><div><dt>Preserved original suite</dt><dd>{data.preserved_tests} test passed</dd></div><div><dt>Original test bytes</dt><dd>{data.original_test_unchanged?'Unchanged':'Changed'}</dd></div></dl><p>{step.result}</p></>}
      {index===4&&<><p>The scripted review cites the current test and the review diff. The runtime checks their freshness and the checklist.</p><pre><code>{JSON.stringify({verification_accepted:data.verification_accepted,state:data.state},null,2)}</code></pre><p>{step.result}</p></>}
     </div>
    </div>
    <footer className="gm-walk-controls"><button type="button" className="system-button" aria-label="Previous demo step" disabled={index===0} onClick={()=>move(index-1)}>← Previous</button><span role="status" aria-live="polite">Step {index+1} of {data.steps.length}</span><button type="button" className="system-button" aria-label="Next demo step" disabled={index===data.steps.length-1} onClick={()=>move(index+1)}>Next →</button></footer>
   </>:<p role="status">{error?'The saved walkthrough could not be loaded.':'Loading recorded walkthrough…'}</p>}
   <p className="gm-meta">Actions and review are scripted; this demonstrates the runtime, not autonomous model success. Switching steps only reads saved content.</p>
   <details><summary>Saved events and reproduction</summary><pre><code>python -B examples/walkthrough.py --output .goal-agent/walkthrough.json</code></pre><p>Python 3.10+, no API key. Use a new output path for another run. <a href={`${repo}/blob/${data?.source_commit||'main'}/examples/walkthrough.py`} target="_blank" rel="noopener noreferrer">Runnable script ↗</a> · <a href={siteUrl('/goal-mode/walkthrough.json')}>Saved output ↗</a></p><p className="gm-meta">Code excerpts are extracted from the same committed script. Files and test subprocesses executed in a temporary project. This page runs neither tools nor a model.</p>{data&&<pre><code>{JSON.stringify(data.events,null,2)}</code></pre>}</details>
  </div>
 </section>;
}
