import {ProjectContentsSlot} from './ProjectSections';
import {ProjectConceptImage} from './ProjectConceptImage';
import {useEffect,useRef,useState} from 'react';
import {movie2songConfig} from './movie2song-config';
import {assetUrl,validatePreview,webUrl,type Preview} from './movie2song-data';
import {SceneCredits,SceneImage} from './Movie2SongMedia';
import {Movie2SongPair} from './Movie2SongPair';
import {Movie2SongResearch} from './Movie2SongResearch';
import {usePairAnswers} from './Movie2SongAnswers';
import {siteUrl} from './site-paths';
import './movie2song.css';
import './movie2song-pair.css';
import './movie2song-typography.css';

export function Movie2Song(){
  const [preview,setPreview]=useState<Preview|null>(null),[error,setError]=useState(false),[attempt,setAttempt]=useState(0);
  useEffect(()=>{const controller=new AbortController();setError(false);
    const optional=(path:string)=>fetch(assetUrl(path),{signal:controller.signal}).then(r=>r.ok?r.json():{}).catch(()=>({}));
    Promise.all([fetch(siteUrl(movie2songConfig.previewUrl),{signal:controller.signal}).then(r=>{if(!r.ok)throw new Error('Unavailable');return r.json();}),optional('covers-manifest.json'),optional('scene-media.json'),optional('research-results.json')])
      .then(([value,covers,frames,research])=>validatePreview(value,{covers,frames,research})).then(setPreview).catch(e=>{if(e.name!=='AbortError')setError(true);});return()=>controller.abort();},[attempt]);
  return <>
    <header className="movie-hero"><p className="movie-kicker">PROJECT / 04 · MOVIE2SONG</p><h1>Movie2Song</h1><p className="project-summary">What song fits this scene?</p>{webUrl(movie2songConfig.fullDemoUrl)&&<a className="system-button" href={movie2songConfig.fullDemoUrl} target="_blank" rel="noopener noreferrer">Try the full demo ↗</a>}</header>
    {!preview&&<div className="movie-loading" role="status">{error?<>Preview unavailable. The saved JSON could not be loaded. <button className="system-button" onClick={()=>setAttempt(n=>n+1)}>Retry</button></>:'Loading saved preview…'}</div>}
    {preview&&<Experience key={preview.curated_example.id} preview={preview}/>}
  </>;
}
function Experience({preview}:{preview:Preview}){
  const {state,update}=usePairAnswers(preview);
  const [active,setActive]=useState(0),[skipResults,setSkipResults]=useState(()=>{try{return sessionStorage.getItem('movie2song-research-revealed')===preview.curated_example.id;}catch{return false;}}),scene=preview.scenes[active];
  const card=useRef<HTMLElement>(null);
  const select=(index:number,scroll=false)=>{setActive(index);if(scroll)requestAnimationFrame(()=>{card.current?.scrollIntoView({block:'start',behavior:'instant'});card.current?.querySelector<HTMLElement>('.scene-content h3')?.focus({preventScroll:true});});};
  const bothDone=preview.scenes.every(s=>state.scenes[s.scene_id].stage===2);
  const anyDone=preview.scenes.some(s=>state.scenes[s.scene_id].stage===2);
  const researchVisible=skipResults||anyDone;
  useEffect(()=>{if(anyDone)setSkipResults(true);},[anyDone]);
  useEffect(()=>{if(skipResults)try{sessionStorage.setItem('movie2song-research-revealed',preview.curated_example.id);}catch{/* Keep the shared reveal working in memory. */}},[skipResults,preview.curated_example.id]);
  const revealed=Object.fromEntries(preview.scenes.map(s=>[s.scene_id,researchVisible]));
  const viewResults=()=>requestAnimationFrame(()=>{document.getElementById('collected-results')?.scrollIntoView({block:'start',behavior:'instant'});document.getElementById('judgments-title')?.focus({preventScroll:true});});
  const choiceLabel=(id:string|null)=>id==='equal'?'Equally fitting':preview.curated_example.songs.find(s=>s.song_id===id)?.title||'—';
  return <><div className="results-entry"><p className="movie-deck">I compare how people and a language model choose songs for a scene’s story and mood.</p><div className="movie-links"><button className="system-button" onClick={()=>{setSkipResults(true);viewResults();}}>Skip to results ↓</button><a className="system-button" href="https://github.com/woaiwuzehe/movie2song" target="_blank" rel="noopener noreferrer"><svg className="source-github-icon" viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M12 .75a11.25 11.25 0 0 0-3.56 21.92c.56.1.77-.24.77-.54v-2.1c-3.13.68-3.79-1.33-3.79-1.33-.51-1.3-1.25-1.64-1.25-1.64-1.02-.7.08-.68.08-.68 1.13.08 1.73 1.16 1.73 1.16 1 1.73 2.64 1.23 3.28.94.1-.73.4-1.23.72-1.51-2.5-.28-5.13-1.25-5.13-5.56 0-1.23.44-2.23 1.16-3.02-.12-.29-.5-1.43.11-2.98 0 0 .95-.3 3.1 1.15A10.8 10.8 0 0 1 12 6.18c.96 0 1.93.13 2.83.38 2.15-1.46 3.1-1.15 3.1-1.15.61 1.55.23 2.69.11 2.98.72.79 1.16 1.79 1.16 3.02 0 4.32-2.63 5.27-5.14 5.55.4.35.76 1.03.76 2.08v3.09c0 .3.2.65.77.54A11.25 11.25 0 0 0 12 .75Z"/></svg>View source ↗</a></div></div><ProjectContentsSlot/><ProjectConceptImage slug="project-04"/><div className="movie-explorer ab-explorer"><section className="movie-window scene-window" ref={card} aria-labelledby="scene-window-title"><h2 className="window-bar" id="scene-window-title">01 / SCENE ARCHIVE</h2><div className="movie-window-content"><p className="movie-film">{preview.movie_title}</p>
    <div className="movie-switch scene-switch" role="group" aria-label="Choose scene">{preview.scenes.map((s,i)=><button key={s.scene_id} className="system-button" aria-label={s.title} title={state.scenes[s.scene_id].stage===2?'Completed':'Not completed'} aria-pressed={active===i} onClick={()=>select(i)}>{s.title}<span className="scene-completion" aria-hidden="true">{state.scenes[s.scene_id].stage===2?' ✓':''}</span></button>)}</div>
    <div className="scene-content" aria-live="polite" aria-atomic="true"><SceneImage key={scene.illustration} scene={scene} caption/><h3 tabIndex={-1}>{scene.title}</h3><p className="scene-description scene-description-full">{scene.description.split('. ')[0]}.</p><p className="scene-description scene-description-short">{scene.description.split('. ')[0]}.</p></div><SceneCredits key={scene.scene_id} scene={scene}/></div></section>
    <Movie2SongPair key={scene.scene_id} preview={preview} scene={scene} answers={state} update={change=>update(scene.scene_id,change)} onNextScene={()=>select((active+1)%preview.scenes.length,true)} onViewResults={viewResults}/>
  </div>{bothDone&&<section className="cross-scene-comparison" aria-labelledby="cross-scene-title"><span className="movie-kicker">YOUR TWO-SCENE COMPARISON</span><h2 id="cross-scene-title">Did the scene change your choice?</h2><div className="cross-scene-table-wrap"><table><thead><tr><th scope="col">Dimension</th>{preview.scenes.map(s=><th scope="col" key={s.scene_id}>{s.title}</th>)}<th scope="col">Changed?</th></tr></thead><tbody>{(['story','feeling'] as const).map(d=><tr key={d}><th scope="row">{d==='story'?'Story':'Feeling'}</th>{preview.scenes.map(s=><td key={s.scene_id} data-choice={state.scenes[s.scene_id][d]}>{choiceLabel(state.scenes[s.scene_id][d])}</td>)}<td className="changed-answer">{state.scenes[preview.scenes[0].scene_id][d]===state.scenes[preview.scenes[1].scene_id][d]?'No':'Yes'}</td></tr>)}</tbody></table></div><p>Compared by song ID, including Equally fitting. Your choices stay in this tab.</p></section>}<Movie2SongResearch preview={preview} revealed={revealed} onRevealResults={()=>setSkipResults(true)}/></>;
}
