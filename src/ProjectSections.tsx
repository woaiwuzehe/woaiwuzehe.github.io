import {useEffect,useRef,useState} from 'react';
import {createPortal} from 'react-dom';
import './project-sections.css';

type Entry={id:string;label:string};
// Labels are read from the actual headings, never a second copy of page copy.
const selectors:Record<string,string>={
 'project-01':'.dr-hero h1,.dr-section>h2',
 'project-02':'.gm-hero h1,.gm-section>h2',
 'project-04':'.movie-hero h1,.relationship-module>header>h2,#pipeline-title,#judgments-title,#transitions-title,.under-the-hood h2',
 'project-05':'.lo-hero h1,.lo-demo-guide>h2,.lo-section>h2',
};
export function ProjectContentsSlot(){return <div className="project-contents-slot" data-contents-slot=""/>;}
export function ProjectSections({slug}:{slug:string}){
 const marker=useRef<HTMLDivElement>(null),[entries,setEntries]=useState<Entry[]>([]),[slot,setSlot]=useState<Element|null>(null),[active,setActive]=useState(''),[open,setOpen]=useState(false);
 useEffect(()=>{
  const root=marker.current?.closest('.project-layout')?.querySelector('main'),selector=selectors[slug];if(!root||!selector)return;
  const scan=()=>{
   const headings=[...root.querySelectorAll<HTMLElement>(selector)];
   const next=headings.map((heading,i)=>{if(!heading.id)heading.id=`${slug}-section-${i+1}`;heading.dataset.sectionAnchor='';return {id:heading.id,label:heading.textContent?.trim()||''};});
   setEntries(old=>JSON.stringify(old)===JSON.stringify(next)?old:next);
   setSlot(root.querySelector('[data-contents-slot]'));
  };
  scan();const observer=new MutationObserver(scan);observer.observe(root,{childList:true,subtree:true,characterData:true});return()=>observer.disconnect();
 },[slug]);
 useEffect(()=>{
  if(entries.length<4)return;
  let frame=0,hashFrame=0;
  const update=()=>{
   const headings=entries.map(e=>document.getElementById(e.id)).filter((h):h is HTMLElement=>!!h);
   let id=headings[0]?.id||'';for(const heading of headings)if(heading.getBoundingClientRect().top<=120)id=heading.id;
   if(window.scrollY+innerHeight>=document.documentElement.scrollHeight-4)id=headings.at(-1)?.id||id;
   setActive(id);
  };
  const schedule=()=>{cancelAnimationFrame(frame);frame=requestAnimationFrame(update);};
  const hash=()=>{
   let id='';try{id=decodeURIComponent(location.hash.slice(1));}catch{return;}
   if(!id)return;
   const target=document.getElementById(id);if(!target||!marker.current?.closest('.project-layout')?.querySelector('main')?.contains(target))return;
   for(let parent=target.parentElement;parent;parent=parent.parentElement)if(parent instanceof HTMLDetailsElement)parent.open=true;
   cancelAnimationFrame(hashFrame);hashFrame=requestAnimationFrame(()=>{target.scrollIntoView({block:'start',behavior:'auto'});schedule();});
  };
  const change=()=>{if(location.hash)hash();else window.scrollTo({top:0,behavior:'auto'});};
  const observer=new IntersectionObserver(schedule,{rootMargin:'-80px 0px -65% 0px'});
  entries.forEach(e=>{const node=document.getElementById(e.id);if(node)observer.observe(node);});
  window.addEventListener('scroll',schedule,{passive:true});window.addEventListener('resize',schedule);window.addEventListener('hashchange',change);
  hash();schedule();return()=>{observer.disconnect();cancelAnimationFrame(frame);cancelAnimationFrame(hashFrame);window.removeEventListener('scroll',schedule);window.removeEventListener('resize',schedule);window.removeEventListener('hashchange',change);};
 },[entries]);
 const links=(mobile:boolean)=><nav aria-label={mobile?'On this page':'Project sections'}>{entries.map((entry,i)=><a key={entry.id} href={`#${entry.id}`} aria-current={active===entry.id?'location':undefined} onClick={()=>{setOpen(false);requestAnimationFrame(()=>document.getElementById(entry.id)?.scrollIntoView({block:'start',behavior:'auto'}));}}><span aria-hidden="true">{String(i+1).padStart(2,'0')}</span>{entry.label}</a>)}</nav>;
 return <><div ref={marker} className="section-navigation-marker"/>{entries.length>=4&&<>
  <aside className="project-section-rail"><div className="project-section-sticky"><p>ON THIS PAGE</p>{links(false)}</div></aside>
  {slot&&createPortal(<div className="project-section-fold"><button type="button" className="section-fold-button" aria-expanded={open} aria-controls={`${slug}-contents`} onClick={()=>setOpen(v=>!v)}>On this page <span aria-hidden="true">{open?'−':'+'}</span></button><div id={`${slug}-contents`} hidden={!open}>{links(true)}</div></div>,slot)}
 </>}</>;
}
