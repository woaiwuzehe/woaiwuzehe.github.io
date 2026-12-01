import {useEffect,useRef,type ReactNode} from 'react';
export function markOverlay(id:string){
 const state={...history.state,atlasOverlay:id};
 if(history.state?.atlasOverlay)history.replaceState(state,'');else history.pushState(state,'');
}
export function dismissOverlay(id:string){if(history.state?.atlasOverlay===id)history.back();}
export function Overlay({id,title,open,onClose,children,className=''}:{id:string;title:string;open:boolean;onClose:()=>void;children:ReactNode;className?:string}){
 const ref=useRef<HTMLDialogElement>(null),close=useRef(onClose);close.current=onClose;
 useEffect(()=>{
  if(!open)return;
  const dialog=ref.current!,restore=document.activeElement as HTMLElement,scroll=window.scrollY,overflow=document.body.style.overflow;
  const back=()=>{if(history.state?.atlasOverlay!==id)close.current();};
  document.body.style.overflow='hidden';dialog.showModal();window.addEventListener('popstate',back);
  return()=>{window.removeEventListener('popstate',back);dialog.close();document.body.style.overflow=overflow;if(restore?.isConnected)restore.focus({preventScroll:true});window.scrollTo(0,scroll);};
 },[id,open]);
 function dismiss(){dismissOverlay(id);close.current();}
 return <dialog ref={ref} id={id} className={`personal-dialog ${className}`} aria-labelledby={`${id}-title`} onCancel={e=>{e.preventDefault();dismiss();}} onClick={e=>{if(e.target===e.currentTarget)dismiss();}} onKeyDown={e=>{
  if(e.key!=='Tab')return;
  const items=[...e.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),select,[tabindex="0"]')].filter(n=>n.getClientRects().length),first=items[0],last=items.at(-1);
  if(e.shiftKey&&document.activeElement===first){e.preventDefault();last?.focus();}else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first?.focus();}
 }}><div className="personal-dialog-shell"><header className="personal-dialog-bar"><span id={`${id}-title`}>{title}</span><button type="button" className="dialog-close system-button" onClick={dismiss} aria-label={`Close ${title}`}>×</button></header><div className="personal-dialog-body">{children}</div></div></dialog>;
}
