import {useEffect,useRef,useState,type PointerEvent,type ReactNode} from 'react';
import {Device} from './Device';
import {projectSlots as projects,projectNumber,type Project} from './projects';
import {MapFeedback} from './MapFeedback';
import {Overlay,markOverlay} from './Overlay';
import './mobile-constellation.css';

const positions=[[24,3],[79,18],[77,66],[23,65],[45,36]];
type View={x:number;y:number;scale:number};
const initial={x:0,y:0,scale:1};
const stored=()=>{try{return JSON.parse(sessionStorage.getItem('atlas-mobile-state')||'{}');}catch{return {};}};
export function MobileConstellation({selected,onSelect,satellite,projectLink}:{selected:number|null;onSelect:(i:number|null)=>void;satellite?:ReactNode;projectLink:(p:Project)=>ReactNode}){
 const [view,setView]=useState<View>(()=>{const v=stored().view;return v&&[v.x,v.y,v.scale].every(Number.isFinite)?v:initial;});
 const [mode,setMode]=useState<'map'|'list'>(()=>stored().mode==='list'?'list':'map');
 const [mobile,setMobile]=useState(()=>matchMedia('(max-width:760px)').matches);
 useEffect(()=>{const media=matchMedia('(max-width:760px)'),change=()=>setMobile(media.matches);media.addEventListener('change',change);return()=>media.removeEventListener('change',change);},[]);
 const viewport=useRef<HTMLDivElement>(null),points=useRef(new Map<number,{x:number;y:number}>()),gesture=useRef({x:0,y:0,distance:0,start:initial,moved:false,pinch:false});
 useEffect(()=>{sessionStorage.setItem('atlas-mobile-state',JSON.stringify({view,mode,selected}));},[view,mode,selected]);
 function select(i:number){markOverlay('project-preview');onSelect(i);}
 function constrain(v:View){const r=viewport.current?.getBoundingClientRect(),s=Math.max(1,Math.min(2.4,v.scale));const bx=(r?.width||0)*(s-1)/2,by=(r?.height||0)*(s-1)/2;return {scale:s,x:Math.max(-bx,Math.min(bx,v.x)),y:Math.max(-by,Math.min(by,v.y))};}
 useEffect(()=>{const observer=new ResizeObserver(()=>setView(v=>constrain(v)));if(viewport.current)observer.observe(viewport.current);return()=>observer.disconnect();},[]);
 function begin(e:PointerEvent<HTMLDivElement>){if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...points.current.values()];gesture.current={x:e.clientX,y:e.clientY,distance:p.length===2?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0,start:view,moved:false,pinch:p.length>1};}
 function move(e:PointerEvent<HTMLDivElement>){if(!points.current.has(e.pointerId))return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture.current,p=[...points.current.values()];if(p.length===2){g.moved=true;g.pinch=true;const distance=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);if(g.distance)setView(constrain({...g.start,scale:g.start.scale*distance/g.distance}));}else if(!g.pinch){const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>7)g.moved=true;if(g.moved)setView(constrain({...g.start,x:g.start.x+dx,y:g.start.y+dy}));}}
 function end(e:PointerEvent<HTMLDivElement>){points.current.delete(e.pointerId);}
 const moved=view.scale>1.01||Math.abs(view.x)>1||Math.abs(view.y)>1;
 const project=selected===null?null:projects[selected];
 return <section className="mobile-constellation" aria-label="Interactive project constellation">
  <header className="mobile-map-heading"><div><h1>Constellation</h1><p>Selected explorations.</p></div><div className="mobile-view-switch" role="group" aria-label="Project view"><button className="system-button" aria-pressed={mode==='map'} onClick={()=>setMode('map')}>Map</button><button className="system-button" aria-pressed={mode==='list'} onClick={()=>setMode('list')}>List</button></div></header>
  <div className="mobile-map-viewport" ref={viewport} data-view={mode}>
   {mode==='map'?<>
    <div className="mobile-map-touch" style={{touchAction:view.scale>1?'none':'pan-y'}} onPointerDown={begin} onPointerMove={move} onPointerUp={end} onClick={e=>{if(e.detail===0||gesture.current.moved||gesture.current.pinch)return;const target=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-mobile-project]');if(target)select(Number(target.dataset.mobileProject));}} onPointerCancel={e=>{points.current.delete(e.pointerId);gesture.current.moved=true;}}>
     <div className="mobile-map-world" style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})`}}>
      <MapFeedback active={selected}/><svg className="mobile-map-outline" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M35 82 140 28 326 65 377 196 337 456 218 525 40 475 18 250Z"/></svg>
      {projects.map((p,i)=><button key={p.slug} data-mobile-project={i} className={`mobile-map-node ${selected===i?'selected':''}`} style={{left:`${positions[p.mapSlot][0]}%`,top:`min(${positions[p.mapSlot][1]}%, calc(100% - var(--node-fit-height,132px)))`}} aria-label={`View information about ${p.title}`} aria-expanded={selected===i} aria-controls="project-preview-title" onClick={e=>{if(e.detail===0)select(i);}}><Device kind={p.illustration}/><span className="mobile-node-label"><span>{projectNumber(i)} <i/></span><strong>{p.title}</strong></span></button>)}
     </div>
    </div>
    <div className="mobile-map-controls" role="group" aria-label="Map view">{moved&&<button className="system-button map-reset" aria-label="Reset map" title="Reset map" onClick={()=>setView(initial)}>↺</button>}<details className="map-zoom-options"><summary className="system-button" aria-label="Map controls">···</summary><div><button className="system-button" aria-label="Zoom out" disabled={view.scale<=1} onClick={()=>setView(v=>constrain({...v,scale:v.scale-.35}))}>−</button><button className="system-button" aria-label="Zoom in" disabled={view.scale>=2.4} onClick={()=>setView(v=>constrain({...v,scale:v.scale+.35}))}>+</button></div></details></div>
    {satellite}
   </>:<ol className="mobile-project-list" aria-label="Project list">{projects.map((p,i)=><li key={p.slug}><button data-list-project={i} onClick={()=>select(i)} aria-label={`Preview ${p.title}`}><span className="mobile-list-number">{projectNumber(i)}</span><span><strong>{p.title}</strong><small>{p.type||p.summary}</small></span><span aria-hidden="true">↗</span></button></li>)}</ol>}
  </div>
  <Overlay id="project-preview" title={project?.title||'Project preview'} open={!!project&&mobile} onClose={()=>{const i=selected;onSelect(null);requestAnimationFrame(()=>viewport.current?.querySelector<HTMLButtonElement>(`[data-mobile-project="${i}"],[data-list-project="${i}"]`)?.focus({preventScroll:true}));}} className="mobile-project-preview">{project&&<><div className="preview-project-art" aria-hidden="true"><Device kind={project.illustration}/></div><p>{project.summary}</p><div className={project.slug==="future-project-05"?"motion-preview-status":undefined}>{project.type&&<p className="preview-type">{project.type}</p>}<div className="preview-link">{projectLink(project)}</div></div></>}</Overlay>
 </section>;
}
