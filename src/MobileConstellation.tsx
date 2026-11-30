import {useEffect,useRef,useState} from 'react';
import type {PointerEvent,ReactNode} from 'react';
import {Device} from './Device';
import {projects,projectNumber,type Project} from './projects';
import {MapFeedback} from './MapFeedback';
import {ArchiveWindow} from './ArchiveWindow';
import './mobile-constellation.css';

const positions=[[25,13],[52,35],[80,14],[23,62],[73,67]];
type View={x:number;y:number;scale:number};
const initial={x:0,y:0,scale:1};
export function MobileConstellation({onSelect,satellite,projectLink}:{onSelect:(i:number|null)=>void;satellite?:ReactNode;projectLink:(p:Project)=>ReactNode}){
 const [selected,setSelected]=useState<number|null>(null),[view,setView]=useState<View>(initial);
 const viewport=useRef<HTMLDivElement>(null),points=useRef(new Map<number,{x:number;y:number}>()),gesture=useRef({x:0,y:0,distance:0,start:initial,moved:false,pinch:false});
 function select(i:number|null){setSelected(i);onSelect(i);}
 function constrain(v:View){const r=viewport.current?.getBoundingClientRect();const s=Math.max(1,Math.min(2.4,v.scale));const bx=(r?.width||0)*(s-1)/2,by=(r?.height||0)*(s-1)/2;return {scale:s,x:Math.max(-bx,Math.min(bx,v.x)),y:Math.max(-by,Math.min(by,v.y))};}
 useEffect(()=>{const observer=new ResizeObserver(()=>setView(v=>constrain(v)));if(viewport.current)observer.observe(viewport.current);return()=>observer.disconnect();},[]);
 function begin(e:PointerEvent<HTMLDivElement>){if(e.button!==0)return;e.currentTarget.setPointerCapture(e.pointerId);points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const p=[...points.current.values()];gesture.current={x:e.clientX,y:e.clientY,distance:p.length===2?Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y):0,start:view,moved:false,pinch:p.length>1};}
 function move(e:PointerEvent<HTMLDivElement>){if(!points.current.has(e.pointerId))return;points.current.set(e.pointerId,{x:e.clientX,y:e.clientY});const g=gesture.current,p=[...points.current.values()];if(p.length===2){g.moved=true;g.pinch=true;const distance=Math.hypot(p[1].x-p[0].x,p[1].y-p[0].y);if(g.distance)setView(constrain({...g.start,scale:g.start.scale*distance/g.distance}));}else if(!g.pinch){const dx=e.clientX-g.x,dy=e.clientY-g.y;if(Math.hypot(dx,dy)>7)g.moved=true;if(g.moved)setView(constrain({...g.start,x:g.start.x+dx,y:g.start.y+dy}));}}
 function end(e:PointerEvent<HTMLDivElement>){const g=gesture.current;if(!g.moved&&!g.pinch){const target=document.elementFromPoint(e.clientX,e.clientY)?.closest<HTMLElement>('[data-mobile-project]');if(target)select(Number(target.dataset.mobileProject));}points.current.delete(e.pointerId);}
 function zoom(delta:number){setView(v=>constrain({...v,scale:v.scale+delta}));}
 return <section className="mobile-constellation" aria-label="Interactive project constellation">
  <header className="mobile-map-heading"><h2>Constellation</h2><p>Selected explorations.</p><a href="#index-project-01">Browse project index ↑</a></header>
  <div className="mobile-map-controls" role="group" aria-label="Map view"><button className="system-button" onClick={()=>setView(initial)}>Overview / Reset</button><button className="system-button" aria-label="Zoom out" disabled={view.scale<=1} onClick={()=>zoom(-.35)}>−</button><button className="system-button" aria-label="Zoom in" disabled={view.scale>=2.4} onClick={()=>zoom(.35)}>+</button><span aria-live="polite">{Math.round(view.scale*100)}%</span></div>
  <div className="mobile-map-viewport" ref={viewport}>
   <div className="mobile-map-touch" onPointerDown={begin} onPointerMove={move} onPointerUp={end} onPointerCancel={e=>{points.current.delete(e.pointerId);gesture.current.moved=true;}}>
    <div className="mobile-map-world" style={{transform:`translate(${view.x}px,${view.y}px) scale(${view.scale})`}}>
     <MapFeedback active={selected}/><svg className="mobile-map-outline" viewBox="0 0 400 560" preserveAspectRatio="none" aria-hidden="true"><path d="M35 82 140 28 326 65 377 196 337 394 218 507 40 428 18 250Z"/></svg>
     {projects.map((p,i)=><button key={p.slug} data-mobile-project={i} className={`mobile-map-node ${selected===i?'selected':''}`} style={{left:`${positions[p.mapSlot][0]}%`,top:`${positions[p.mapSlot][1]}%`}} aria-label={`View information about ${p.title}`} aria-expanded={selected===i} aria-controls="mobile-map-info" onClick={e=>{if(e.detail===0)select(i);}}><Device kind={p.illustration}/><span className="mobile-node-label"><span>{projectNumber(i)} <i/></span><strong>{p.title}</strong></span></button>)}
    </div>
   </div>
   {satellite}
   {selected!==null&&<div className="mobile-map-info" id="mobile-map-info"><button className="system-button mobile-map-close" aria-label="Close project information" onClick={()=>{const i=selected;select(null);viewport.current?.querySelector<HTMLButtonElement>(`[data-mobile-project="${i}"]`)?.focus();}}>×</button><ArchiveWindow idPrefix="mobile-" project={projects[selected]} link={projectLink(projects[selected])}/></div>}
  </div><p className="mobile-map-help">Tap a project · Drag to explore · Pinch to zoom</p>
 </section>;
}
