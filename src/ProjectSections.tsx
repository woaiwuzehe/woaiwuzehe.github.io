import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import {Overlay,markOverlay} from './Overlay';
import './project-sections.css';

type Entry={id:string;label:string};
// Labels are read from the actual headings, never a second copy of page copy.
const selectors:Record<string,string>={
 'project-01':'.dr-section>h2',
 'project-02':'.gm-section>h2',
 'project-04':'.movie-hero h1,.relationship-module>header>h2,#pipeline-title,#judgments-title,#transitions-title,.under-the-hood h2',
 'project-05':'.lo-hero h1,.lo-demo-guide>h2,.lo-section>h2',
 'future-project-05':'.dim-section>h2',
};
export function ProjectContentsSlot(){return <div className="project-contents-slot" data-contents-slot=""/>;}
export function ProjectSections({slug}:{slug:string}){
 const marker=useRef<HTMLDivElement>(null),[entries,setEntries]=useState<Entry[]>([]),[slot,setSlot]=useState<Element|null>(null),[active,setActive]=useState(''),[open,setOpen]=useState(false);
 useEffect(()=>{
  const root=marker.current?.closest('.project-layout')?.querySelector('main'),selector=selectors[slug];if(!root||!selector)return;
  const scan=()=>{
   const headings=[...root.querySelectorAll<HTMLElement>(selector)];
   const next=headings.map((heading,i)=>{if(!heading.id)heading.id=`${slug}-section-${i+1}`;heading.dataset.sectionAnchor='';return {id:heading.id,label:heading.dataset.sectionLabel||heading.textContent?.trim()||''};});
   setEntries(old=>JSON.stringify(old)===JSON.stringify(next)?old:next);
   setSlot(marker.current?.closest('.project-layout')?.querySelector('[data-contents-slot]')||null);
  };
  scan();const header=marker.current?.closest('.project-layout')?.querySelector('.project-top');const size=new ResizeObserver(()=>{if(header){const height=Math.ceil(header.getBoundingClientRect().height);(root as HTMLElement).style.setProperty('--project-navigation-offset',`${height+16}px`);(header.parentElement as HTMLElement).style.setProperty('--project-sticky-offset',`${height}px`);}});if(header)size.observe(header);const observer=new MutationObserver(scan);observer.observe(root,{childList:true,subtree:true,characterData:true});return()=>{observer.disconnect();size.disconnect();};
 },[slug]);
 useEffect(()=>{
  if(entries.length<4)return;
  let frame=0;
  const update=()=>{
   const headings=entries.map(e=>document.getElementById(e.id)).filter((h):h is HTMLElement=>!!h);
   const body=marker.current?.closest('.project-layout')?.querySelector('main');
   const offset=body?Number.parseFloat(getComputedStyle(body).getPropertyValue('--project-navigation-offset'))||96:96;
   let id=headings[0]?.id||'';for(const heading of headings)if(heading.getBoundingClientRect().top<=offset+8)id=heading.id;
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)id=headings.at(-1)?.id||id;
   setActive(id);
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  const hash=()=>{
   let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   if(!id)return;
   const target=document.getElementById(id);if(!target||!marker.current?.closest('.project-layout')?.querySelector('main')?.contains(target))return;
   for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;
   target.scrollIntoView({block:'start',behavior:'auto'});schedule();
  };
  // Restore a deep link after asynchronous public snapshots and fonts settle.
  // Any user input cancels this one-shot restoration; it never follows scrolling.
  const root=marker.current?.closest('.project-layout')?.querySelector('main');
  let alive=true,waiting=false;
  const settle=()=>{
   if(!alive||!waiting||!root)return;
   const loading=[...root.querySelectorAll('[role="status"]')].some(node=>/^Loading\b/i.test(node.textContent?.trim()||''));
   if(!loading&&document.fonts.status==='loaded'){waiting=false;settlement.disconnect();hash();}
  };
  const settlement=new MutationObserver(settle);
  const restore=()=>{waiting=!!location.hash;if(waiting&&root){settlement.observe(root,{childList:true,subtree:true,characterData:true});settle();void document.fonts.ready.then(settle);}};
  const interrupt=()=>{waiting=false;settlement.disconnect();};
  const change=()=>{interrupt();if(location.hash){hash();restore();}else window.scrollTo({top:0,behavior:'auto'});};
  const observer=new IntersectionObserver(schedule,{rootMargin:'-80px 0px -65% 0px'});
  entries.forEach(e=>{const node=document.getElementById(e.id);if(node)observer.observe(node);});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('hashchange',change);
  window.addEventListener('wheel',interrupt,{passive:true});window.addEventListener('pointerdown',interrupt,{passive:true});window.addEventListener('keydown',interrupt);
  hash();restore();schedule();return()=>{alive=false;interrupt();observer.disconnect();cancelAnimationFrame(frame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('hashchange',change);window.removeEventListener('wheel',interrupt);window.removeEventListener('pointerdown',interrupt);window.removeEventListener('keydown',interrupt);};
 },[entries]);
 const choose=(id:string)=>{
  setOpen(false);const state={...history.state};delete state.atlasOverlay;history.replaceState(state,'',`#${id}`);
  requestAnimationFrame(()=>{window.dispatchEvent(new HashChangeEvent('hashchange'));document.getElementById(id)?.scrollIntoView({block:'start',behavior:'auto'});});
 };
 const links=(mobile:boolean)=><nav aria-label={mobile?'On this page':'Project sections'}>{entries.map((entry,i)=><a key={entry.id} href={`#${entry.id}`} aria-current={active===entry.id?'location':undefined} onClick={e=>{if(mobile){e.preventDefault();choose(entry.id);}}}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{entry.label}</a>)}</nav>;
 return <><div ref={marker} className="section-navigation-marker"/>{entries.length>=4&&<>
  <aside className="project-section-rail"><div className="project-section-sticky">{links(false)}</div></aside>
  {slot&&createPortal(<div className="project-section-fold"><button type="button" className="section-fold-button" aria-label="Contents" aria-expanded={open} aria-controls="project-contents" onClick={()=>{markOverlay('project-contents');setOpen(true);}}><span>Contents <span className="current-section">· {entries.find(e=>e.id===active)?.label||entries[0]?.label}</span></span><span aria-hidden="true">+</span></button></div>,slot)}
  <Overlay id="project-contents" title="Contents" open={open} onClose={()=>setOpen(false)} className="project-contents-dialog">{links(true)}</Overlay>
 </>}</>;
}
