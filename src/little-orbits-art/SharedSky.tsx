import { useEffect, useRef, type ReactNode } from 'react';
import './shared-sky.css';
const t=(value:string)=>value==='共享星空'?'Shared sky':value==='关闭'?'Close':value;

export type SkyPerson={id:string;name:string;label:string;art:ReactNode;onOpen:()=>void;dock?:ReactNode;interactiveArt?:boolean};
// Presentation only. Product permissions and the portfolio's local fixtures stay separate.
export function SharedSky({people,actions,notice}:{people:SkyPerson[];actions:ReactNode;notice?:ReactNode}){
  return <div className="shared-sky"><div className="shared-sky-canvas" aria-label={t('共享星空')}>
    <svg className="shared-sky-orbit" viewBox="0 0 400 600" preserveAspectRatio="none" aria-hidden="true"><path d="M65 155Q340 90 310 370T80 480" fill="none" stroke="#7e849b" strokeWidth="1" strokeDasharray="2 7" opacity=".35"/></svg>
    {people.map((p,i)=><div className={`shared-sky-world world-${i}`} key={p.id}>{p.interactiveArt ? <div className="shared-sky-planet" onClick={p.onOpen}><button type="button" className="shared-sky-name shared-sky-name-button" aria-label={p.label} onClick={e=>{e.stopPropagation();p.onOpen();}}>{p.name}</button>{p.art}</div> : <button type="button" className="shared-sky-planet" aria-label={p.label} onClick={p.onOpen}><span className="shared-sky-name">{p.name}</span>{p.art}</button>}<div className="shared-sky-dock" data-satellite-dock={p.id}>{p.dock}</div></div>)}
  </div><div className="shared-sky-actions">{actions}</div><div className="shared-sky-notice" role="status">{notice}</div></div>;
}

export function SkySheet({children,titleId,onClose,busy=false,kind='detail'}:{children:ReactNode;titleId:string;onClose:()=>void;busy?:boolean;kind?:string}){
  const sheet=useRef<HTMLElement>(null),close=useRef(onClose),blocked=useRef(busy);
  close.current=onClose;blocked.current=busy;
  useEffect(()=>{
    const previous=document.activeElement as HTMLElement|null;
    const host=sheet.current?.closest('.lo-demo-screen,.sky-product');
    const focusable=()=>[...(sheet.current?.querySelectorAll<HTMLElement>('button:not([disabled]),select,input,textarea,a[href],[tabindex="0"]')||[])].filter(e=>e.getClientRects().length>0);
    focusable()[0]?.focus({preventScroll:true});
    const key=(e:KeyboardEvent)=>{
      if(e.key==='Escape'&&!blocked.current){e.preventDefault();close.current();}
      if(e.key==='Tab'){const items=focusable(),first=items[0],last=items.at(-1);if(!sheet.current?.contains(document.activeElement)||(!e.shiftKey&&document.activeElement===last)){e.preventDefault();first?.focus();}else if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}}
    };
    document.addEventListener('keydown',key);
    return()=>{document.removeEventListener('keydown',key);const target=previous?.isConnected?previous:host?.querySelector<HTMLElement>('.shared-sky-actions button');target?.focus({preventScroll:true});};
  },[]);
  return <div className="sky-sheet-overlay overlay" onMouseDown={e=>{if(e.target===e.currentTarget&&!busy)onClose();}}><section ref={sheet} className={`sky-sheet dialog ${kind}`} role="dialog" aria-modal="true" aria-labelledby={titleId}><button type="button" className="sky-sheet-close close" aria-label={t('关闭')} disabled={busy} onClick={onClose}>×</button>{children}</section></div>;
}
