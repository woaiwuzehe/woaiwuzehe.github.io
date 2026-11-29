import {comparisonFor,matchingModes,type Preview,type ResearchCount,type ResearchScene,type Scene} from './movie2song-data';
import './movie2song-results.css';
import {OpenAIIcon} from './Movie2SongIcons';

export type RevealedScenes=Record<string,boolean>;
export const answerName=(preview:Preview,id:string)=>({equal:'Equally fitting',unable_to_judge:'Unable to judge',missing:'Unfilled',not_listened:'Not listened',unresolved:'Unresolved non-answer'}[id]||preview.curated_example.songs.find(s=>s.song_id===id)?.title||id);
const dimensionName=(d:string)=>d==='story'?'Story':'Feeling';
const modeFor=(d:string)=>d==='story'?'Story Themes':'Song Mood';
function Diamond(){return <svg className="model-diamond" width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="m7 1 6 6-6 6-6-6Z"/></svg>;}
function PlotLegend(){return <div className="results-legend"><span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><circle cx="6" cy="6" r="4.5" fill="#171717"/></svg> Circle = one human song choice</span><span><Diamond/> Diamond = model choice, not a human vote</span><span>Other responses: = equal · ? unable · / unfilled</span></div>;}
function Locked({scene,onRevealResults}:{scene:Scene;onRevealResults:()=>void}){return <div className="results-locked"><p>Choose first, or explore the results.</p><p>Answer Story and Feeling for <strong>{scene.title}</strong> above, or view the saved research now. Viewing results does not submit an answer.</p><button className="system-button" onClick={onRevealResults}>Show results</button></div>;}

function Dots({count,outline=false}:{count:number;outline?:boolean}){
  return <svg className="human-dots" width={Math.max(18,count*18)} height="24" viewBox={`0 0 ${Math.max(18,count*18)} 24`} aria-hidden="true">{Array.from({length:count},(_,i)=><circle className="human-dot" key={i} cx={8+i*18} cy="12" r="5" fill={outline?'white':'#171717'} stroke="#171717" strokeWidth="1.2"/>)}</svg>;
}
function VoteRow({preview,scene,row}:{preview:Preview;scene:Scene;row:ResearchCount}){
  const result=comparisonFor(preview,scene,modeFor(row.dimension));
  const songIds=preview.curated_example.songs.map(s=>s.song_id);
  const others=['equal','unable_to_judge','missing','not_listened','unresolved'].filter(s=>(row.votes[s]||0)>0||result?.choice===s);
  return <div className="vote-dimension" data-dimension={row.dimension}><h4>{dimensionName(row.dimension)} <span>{row.total} human responses</span></h4>
    <div className="song-votes">{songIds.map((id,i)=><div className="vote-group" key={id} data-answer={id} data-count={row.votes[id]||0}><div className="vote-label"><span>{answerName(preview,id)}</span><strong>{row.votes[id]||0}</strong></div><Dots count={row.votes[id]||0} outline={i===1}/>{result?.choice===id&&<span className="model-mark" aria-label={`Model chooses ${answerName(preview,id)}`}><Diamond/> Model</span>}</div>)}</div>
    <div className="other-votes">{others.map(id=><div key={id} data-answer={id} data-count={row.votes[id]||0}><span className="state-symbol" aria-hidden="true">{id==='equal'?'=':id==='unable_to_judge'?'?':id==='missing'?'/':'·'}</span><span>{answerName(preview,id)} <strong>{row.votes[id]||0}</strong></span>{result?.choice===id&&<span className="model-mark"><Diamond/> Model</span>}</div>)}</div>
    {!result&&<p className="not-run">Model: Not run</p>}
  </div>;
}
// Editorial summaries are bound to immutable saved response IDs, not scene names.
// A later run falls back to a complete short sentence or its folded original.
const reasonSummaries:Record<string,string>={
  resp_0b7bc6aec03d3d34006af673ef4f7487d18bb3a509b2d58b1a:"The model linked Nora’s refusal and changed family dynamics to As It Was’s theme of coming to terms with change.",
  resp_06afd59319e9aead006af673f0b88887d1ae698365a2a01ab4:"The model matched the quiet, reflective refusal to Kaerou’s warm and quietly accepting mood.",
  resp_08358f365be4372f006af673f230c487d1a38cea55dc0b5db1:"The model linked the changed father–daughter relationship to As It Was’s theme of a familiar life moving on.",
  resp_0d0969fcfcf6967c006af673f3ba2c87d183bfc241f8942601:"The model matched tentative communication and shared work to Kaerou’s reflective, accepting mood."
};
function shortReason(result:NonNullable<ReturnType<typeof comparisonFor>>){
  if(result.runId&&reasonSummaries[result.runId])return reasonSummaries[result.runId];
  const sentence=result.reason.match(/^.*?[.!?](?:\s|$)/)?.[0]?.trim()||result.reason;
  return sentence.length<=230?sentence:null;
}
function ModelNotes({preview,revealed,onRevealResults}:{preview:Preview;revealed:RevealedScenes;onRevealResults:()=>void}){
  const runs=preview.scenes.flatMap(scene=>matchingModes.map(mode=>({scene,mode,result:comparisonFor(preview,scene,mode)}))).filter(r=>r.result);
  const signatures=[...new Set(runs.map(r=>`${r.result!.status}|${r.result!.model}|${r.result!.completedAt?.slice(0,10)}`))];
  const first=runs[0]?.result,completed=first?.completedAt;
  const date=completed?new Intl.DateTimeFormat('en-CA',{timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(completed)):null;
  const any=Object.values(revealed).some(Boolean);
  return <section className="model-notes" aria-labelledby="model-notes-title"><header><h3 id="model-notes-title">Model notes</h3>{any&&signatures.length===1&&first&&<p className="model-run-meta"><span>{first.status==='offline'?'Offline baseline':'Saved LLM result'}</span> · <strong className="model-provider">{first.model||'Model not recorded'}{first.model?.startsWith('gpt-')&&<OpenAIIcon/>}</strong>{date&&<> · <time dateTime={completed}>{date} · Pacific time</time></>}</p>}</header>{any&&<p className="no-audio">Model uses written descriptions; no audio input.</p>}<div className="results-panel-grid">{preview.scenes.map(scene=><article className="model-note" key={scene.scene_id} data-scene={scene.scene_id}><h4>{scene.title}</h4>{!revealed[scene.scene_id]?<Locked scene={scene} onRevealResults={onRevealResults}/>:<><div className="model-result-rows">{matchingModes.map(mode=>{const result=comparisonFor(preview,scene,mode),summary=result&&shortReason(result);return <div key={mode} data-model-dimension={mode==='Story Themes'?'story':'feeling'} data-model-choice={result?.choice||'not_run'}><h5>{mode==='Story Themes'?'Story':'Feeling'}</h5>{result?<>{signatures.length!==1&&<p className="model-run-meta">{result.status==='offline'?'Offline baseline':result.model} · {result.completedAt||'Date not recorded'}</p>}{summary?<p>{summary}</p>:<p>See the saved explanation below.</p>}</>:<p>Not run</p>}</div>;})}</div><details className="results-run-details"><summary>View full reasoning / Run details</summary>{matchingModes.map(mode=>{const result=comparisonFor(preview,scene,mode);return result&&<div key={mode}><h5>{mode}</h5><p className="model-answer">Model choice: {answerName(preview,result.choice)}</p><p>{result.reason}</p><dl><dt>Run ID</dt><dd>{result.runId||'Not recorded'}</dd><dt>Source</dt><dd>{result.source}</dd><dt>Completed (UTC)</dt><dd>{result.completedAt||'Not recorded'}</dd><dt>Input basis</dt><dd>{result.basis}</dd></dl><pre>{JSON.stringify(result.details,null,2)}</pre></div>;})}</details></>}</article>)}</div></section>;
}
function DataTable({preview,scene,data}:{preview:Preview;scene:Scene;data:ResearchScene}){
  const ids=[...preview.curated_example.songs.map(s=>s.song_id),'equal','unable_to_judge','missing','not_listened','unresolved'];
  return <details className="results-data-table"><summary>Equivalent data table</summary><table><caption>{scene.title} · human counts and separately marked model choices</caption><thead><tr><th>Question</th><th>Answer</th><th>Human</th><th>Model</th></tr></thead><tbody>{data.counts.flatMap(row=>ids.filter(id=>!['not_listened','unresolved'].includes(id)||row.votes[id]>0).map(id=><tr key={row.dimension+id}><th scope="row">{dimensionName(row.dimension)}</th><td>{answerName(preview,id)}</td><td>{row.votes[id]||0}</td><td>{comparisonFor(preview,scene,modeFor(row.dimension))?.choice===id?'Model':'—'}</td></tr>))}</tbody></table></details>;
}
function HumanPanel({preview,scene,data,revealed,onRevealResults}:{preview:Preview;scene:Scene;data?:ResearchScene;revealed:boolean;onRevealResults:()=>void}){
  return <article className="human-panel" data-scene={scene.scene_id}><header><h3><span className="chart-scene-number" aria-hidden="true">{String(preview.scenes.indexOf(scene)+1).padStart(2,'0')}</span>{scene.title}</h3><span>HUMAN RESPONSES + MODEL CHOICES</span></header>{!revealed?<Locked scene={scene} onRevealResults={onRevealResults}/>:<>{data?data.counts.map(row=><VoteRow key={row.dimension} preview={preview} scene={scene} row={row}/>):<p className="research-pending">Human count export pending.</p>}{data&&<DataTable preview={preview} scene={scene} data={data}/>}</>}</article>;
}

function FlowPlot({preview,scene,data}:{preview:Preview;scene:Scene;data:ResearchScene}){
  if(!data.transitions)return <p className="research-pending">Paired responses pending. Question totals alone cannot identify who changed a choice.</p>;
  const ids=preview.curated_example.songs.map(s=>s.song_id);
  const allStates=[...ids,'equal','unable_to_judge','missing','not_listened','unresolved'];
  const states=allStates.filter(id=>ids.includes(id)||data.transitions!.some(t=>t.story===id||t.feeling===id));
  const total=(side:'story'|'feeling',id:string)=>data.transitions!.filter(t=>t[side]===id).reduce((n,t)=>n+t.count,0);
  const position=(id:string)=>52+(ids.includes(id)?ids.indexOf(id):2+allStates.slice(2).filter(other=>preview.research?.scenes.some(s=>s.transitions?.some(t=>t.story===other||t.feeling===other))).indexOf(id))*70;
  const left:Record<string,number>={},right:Record<string,number>={};
  const lines=data.transitions.flatMap(t=>Array.from({length:t.count},(_,i)=>{
    const a=left[t.story]||0,b=right[t.feeling]||0;left[t.story]=a+1;right[t.feeling]=b+1;
    const y1=position(t.story)+(a-(total('story',t.story)-1)/2)*10,y2=position(t.feeling)+(b-(total('feeling',t.feeling)-1)/2)*10;
    const isSongs=ids.includes(t.story)&&ids.includes(t.feeling),changed=isSongs&&t.story!==t.feeling,blank=['missing','unresolved'].includes(t.story)||['missing','unresolved'].includes(t.feeling);
    return {key:`${t.story}-${t.feeling}-${i}`,y1,y2,changed,isSongs,blank,story:t.story,feeling:t.feeling};
  }));
  const extraStates=allStates.slice(2).filter(id=>preview.research?.scenes.some(s=>s.transitions?.some(t=>t.story===id||t.feeling===id))).length;
  const height=Math.max(3,2+extraStates)*70+16,chartWidth=320,start=98,end=222;
  const labels=(id:string)=>id==='unable_to_judge'?['Unable','to judge']:id==='equal'?['Equally','fitting']:answerName(preview,id).split('|');
  return <><svg className="choice-flow" viewBox={`0 0 ${chartWidth} ${height}`} role="img" aria-label={`${scene.title}: ${data.transitions.map(t=>`${answerName(preview,t.story)} to ${answerName(preview,t.feeling)}, ${t.count}`).join('; ')}`}><text x="0" y="13" className="flow-axis">STORY</text><text x={chartWidth} y="13" textAnchor="end" className="flow-axis">FEELING</text>{states.map(id=><g key={id} className="flow-state-labels">{total('story',id)>0&&labels(id).map((word,i)=><text key={i} x="0" y={position(id)-4+i*15}>{word}</text>)}{total('feeling',id)>0&&labels(id).map((word,i)=><text key={i} x={chartWidth} y={position(id)-4+i*15} textAnchor="end">{word}</text>)}</g>)}{lines.map(line=><g key={line.key} data-transition={`${line.story}|${line.feeling}`}><path className={`transition-line ${line.changed?'changed':line.isSongs?'same':'other'}`} d={line.blank?`M${start} ${line.y1}h20 M${end-20} ${line.y2}h20`:`M${start} ${line.y1}C${start+42} ${line.y1} ${end-42} ${line.y2} ${end} ${line.y2}`}/><circle cx={start} cy={line.y1} r="2.5" fill="white" stroke={line.changed?'#d50065':'#777d70'}/><circle cx={end} cy={line.y2} r="2.5" fill="white" stroke={line.changed?'#d50065':'#777d70'}/></g>)}</svg><details className="results-data-table"><summary>Anonymous combination counts</summary><table><thead><tr><th>Story</th><th>Feeling</th><th>Count</th></tr></thead><tbody>{data.transitions.map(t=><tr key={t.story+t.feeling}><td>{answerName(preview,t.story)}</td><td>{answerName(preview,t.feeling)}</td><td>{t.count}</td></tr>)}</tbody></table></details></>;
}
function MethodComparison(){return <section className="research-method"><h3>Different inputs. Shared questions.</h3><div className="method-diagram-compact"><div className="method-branches"><div><span>HUMAN</span><p>Scene text + recordings</p><strong>Story / Feeling choices</strong></div><div><span>MODEL</span><p>Scene text + song descriptions</p><strong>Story / Feeling choices</strong></div></div><svg className="method-connectors" viewBox="0 0 600 40" preserveAspectRatio="none" aria-hidden="true"><path d="M150 0V16H300V40 M450 0V16H300"/></svg><p className="method-output">Compare judgments</p></div></section>;}
function AgreementTable({preview,revealed,onRevealResults}:{preview:Preview;revealed:RevealedScenes;onRevealResults:()=>void}){
  const research=preview.research;
  const rows=[['story','Story agreement'],['feeling','Feeling agreement'],['both','Both judgments agree']];
  return <div className="agreement-table-wrap"><table className="agreement-table"><caption>Saved exploratory agreement counts</caption><thead><tr><th scope="col">Judgment</th>{preview.scenes.map(scene=><th scope="col" key={scene.scene_id}>{scene.title}</th>)}</tr></thead><tbody>{rows.map(([key,label])=><tr key={key}><th scope="row">{label}</th>{preview.scenes.map(scene=>{const data=research?.scenes.find(s=>s.scene_id===scene.scene_id),a=key==='both'?data?.joint_agreement:data?.counts.find(c=>c.dimension===key)?.agreement;return <td key={scene.scene_id} data-scene={scene.scene_id} data-agreement={key}>{!revealed[scene.scene_id]?<button className="text-results-button" onClick={onRevealResults}>Show results</button>:a?<strong>{a.matching??'—'} / {a.denominator}</strong>:'Pending'}</td>;})}</tr>)}</tbody></table></div>;
}
function CaseStatus({preview}:{preview:Preview}){
  const research=preview.research;
  const human=!!research&&research.participants>0&&research.total_judgments>0&&research.valid_answers>0&&preview.scenes.every(scene=>research.scenes.some(s=>s.scene_id===scene.scene_id&&s.counts.length===2));
  const runs=preview.scenes.flatMap(scene=>matchingModes.map(mode=>comparisonFor(preview,scene,mode)));
  const live=runs.length>0&&runs.every(r=>r?.status==='live'&&r.runId&&r.model&&r.completedAt);
  const offline=runs.length>0&&runs.every(r=>r?.status==='offline');
  return <div className="case-status" aria-label="Current two-scene case study status"><div><strong>{human?'Human responses collected':'Human responses unavailable'}</strong>{human&&<span>{research!.participants} participants · {research!.valid_answers}/{research!.total_judgments} valid answers</span>}</div><div><strong>{live?'Model run complete':offline?'Offline baseline available':'Model run incomplete'}</strong><span>{runs.filter(Boolean).length}/{runs.length} saved judgments</span></div></div>;
}
export function Movie2SongResults({preview,revealed,onRevealResults}:{preview:Preview;revealed:RevealedScenes;onRevealResults:()=>void}){
  const research=preview.research,any=Object.values(revealed).some(Boolean),all=preview.scenes.every(s=>revealed[s.scene_id]);
  const counts=(id:string)=>research?.scenes.flatMap(s=>s.counts).reduce((n,c)=>n+(c.votes[id]||0),0)||0;
  const story=preview.scenes.map(s=>comparisonFor(preview,s,'Story Themes')),feeling=preview.scenes.map(s=>comparisonFor(preview,s,'Song Mood'));
  const sameAcrossScenes=all&&preview.scenes.length>1&&story.every(r=>r&&r.choice===story[0]?.choice)&&feeling.every(r=>r&&r.choice===feeling[0]?.choice);
  const songName=(id:string)=>id==='fujii-kaze-kaerou'?'Kaerou':answerName(preview,id);
  const divided=research?.scenes.every(s=>s.counts.every(c=>preview.curated_example.songs.every(song=>c.votes[song.song_id]>0)));
  return <div className="movie-results" id="collected-results"><section className="results-main" aria-labelledby="judgments-title"><header className="results-section-header"><p className="movie-kicker">02 / COLLECTED JUDGMENTS</p><h2 id="judgments-title" tabIndex={-1}>One scene. Different judgments.</h2><CaseStatus preview={preview}/>{sameAcrossScenes&&<p className="result-finding">Across both scenes, the model chose {songName(story[0]!.choice)} for story and {songName(feeling[0]!.choice)} for feeling.{divided?' Human choices were more divided.':''}</p>}{research&&any?<p className="cohort-stats">{research.participants} participants · {research.scenes.length} scenes · {research.explicit_song_answers} song choices · {counts('unable_to_judge')} unable to judge</p>:<p>Make your choices above, or explore the saved research.</p>}</header><PlotLegend/><div className="results-panel-grid">{preview.scenes.map(scene=><HumanPanel key={scene.scene_id} preview={preview} scene={scene} data={research?.scenes.find(s=>s.scene_id===scene.scene_id)} revealed={!!revealed[scene.scene_id]} onRevealResults={onRevealResults}/>)}</div><ModelNotes preview={preview} revealed={revealed} onRevealResults={onRevealResults}/></section>
    <section className="results-transitions" aria-labelledby="transitions-title"><header className="results-section-header"><p className="movie-kicker">03 / WITHIN-SCENE CHANGES</p><h2 id="transitions-title">When the question changes.</h2><p>Each line connects one participant’s story and feeling choices.</p><div className="flow-legend"><span>Gray: same song</span><span>Magenta: changed song</span><span>Dashed: another response</span></div></header><div className="results-panel-grid">{preview.scenes.map(scene=><article className="flow-panel" key={scene.scene_id} data-scene={scene.scene_id}><h3><span className="chart-scene-number" aria-hidden="true">{String(preview.scenes.indexOf(scene)+1).padStart(2,'0')}</span>{scene.title}</h3>{!revealed[scene.scene_id]?<Locked scene={scene} onRevealResults={onRevealResults}/>:research?.scenes.find(s=>s.scene_id===scene.scene_id)?<FlowPlot preview={preview} scene={scene} data={research.scenes.find(s=>s.scene_id===scene.scene_id)!}/>:<p>Paired response export pending.</p>}</article>)}</div></section>
    <section className="results-agreement" aria-labelledby="agreement-title"><header className="results-section-header"><p className="movie-kicker">04 / EXPLORATORY AGREEMENT</p><h2 id="agreement-title">Where people and model agree.</h2><p>Agreement describes shared choices, not correctness.</p></header><AgreementTable preview={preview} revealed={revealed} onRevealResults={onRevealResults}/>{research&&any&&<><details className="results-limitations"><summary>Study details — current case</summary><p className="consensus-note"><strong>Original unanimous, opposite-preference criterion:</strong> {research.consensus.eligible}/{research.consensus.total} eligible cases. {research.consensus.value===null?'Not computable — not 0%.':research.consensus.status}</p><p>Added after this round of data collection: post-collection exploratory agreement. These are not formal pilot results.</p><p>{research.analysis.rule}</p><p>Joint agreement uses paired records, not the product of per-question rates. Equal, unable and unfilled responses are excluded from song-only denominators.</p><p>Anonymous combinations are within each scene only; no cross-scene participant tracking is implied. Missing endpoints do not imply a connecting choice.</p><p>Survey order was fixed: {answerName(preview,research.fixed_human_mapping.A)} / {answerName(preview,research.fixed_human_mapping.B)}.</p><p>{research.recording_comparability}</p><ul>{research.limitations.map(note=><li key={note}>{note}</li>)}</ul><p>Source: {research.provenance.report_file}<br/>Report SHA-256: {research.provenance.report_sha256}</p></details></>}<MethodComparison/></section>
  </div>;
}

