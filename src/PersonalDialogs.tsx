import {Biography} from './Biography';
import {markOverlay} from './Overlay';
import {CopyIcon,CheckIcon} from './ActionIcons';
import {ContactIcon} from './ContactIcons';
import './contact-and-map.css';
import { useEffect, useRef, useState, useId } from 'react';
import {personal,resumeUrls} from './personal';
import './resume.css';

export type PersonalDialog = 'contact' | 'resume' | 'transmission' | 'about';
function Contact() {
  const [feedback,setFeedback]=useState(''),[copied,setCopied]=useState(false);
  const copyTooltip=useId();
  const timer=useRef<ReturnType<typeof setTimeout>|undefined>(undefined);
  useEffect(()=>()=>clearTimeout(timer.current),[]);
  const {email,github,linkedin,meeting}=personal.contact;
  async function copy() {
    if(!email)return;
    clearTimeout(timer.current);setCopied(false);
    try {await navigator.clipboard.writeText(email);setCopied(true);setFeedback('Email copied.');}
    catch {setFeedback('Copy unavailable. Select the email address to copy it.');}
    clearTimeout(timer.current);timer.current=setTimeout(()=>{setFeedback('');setCopied(false);},3000);
  }
  return <>{meeting&&<section className="contact-meeting"><h3><ContactIcon kind="Meeting"/>Get in touch</h3><a className="system-button" href={meeting} target="_blank" rel="noopener noreferrer">Book a meeting ↗</a></section>}<dl className="contact-list">
    {email&&<div><dt><ContactIcon kind="Email"/>Email</dt><dd><div className="email-actions"><a href={`mailto:${email}`}>{email}</a><button className="system-button icon-button copy-email-button" aria-label="Copy email address" aria-describedby={copyTooltip} data-copy-state={copied?'success':'idle'} onClick={copy}>{copied?<CheckIcon/>:<CopyIcon size={20}/>}<span className="action-tooltip" id={copyTooltip} role="tooltip">Copy email</span></button></div><p className="copy-feedback" role="status" aria-live="polite">{feedback}</p></dd></div>}
    {([['GitHub',github],['LinkedIn',linkedin]] as const).map(([label,url])=>url&&<div key={label}><dt><ContactIcon kind={label}/>{label}</dt><dd><a href={url} aria-label={`${label}: ${url.replace(/^https?:\/\/(?:www\.)?/,'').replace(/\/$/,'')}`} target="_blank" rel="noopener noreferrer">{url.replace(/^https?:\/\/(?:www\.)?/,'').replace(/\/$/,'')}</a></dd></div>)}
    </dl></>;

}
function Resume() {
 return <><div className="resume-toolbar"><a className="system-button" href={resumeUrls.view} target="_blank" rel="noopener noreferrer">Open resume ↗</a><p>If the preview is unavailable, open the resume in a new tab.</p></div><iframe className="resume-frame" src={resumeUrls.preview} title="Zeheng Wu resume — Google Drive preview" referrerPolicy="strict-origin-when-cross-origin"/></>;
}
export function PersonalDialogs({active,onClose,onChange,onLaunch}: {active:PersonalDialog|null;onClose:()=>void;onChange?:(value:PersonalDialog)=>void;onLaunch?:()=>void}) {
  const ref=useRef<HTMLDialogElement>(null);
  const restore=useRef<HTMLElement|null>(null);
  const close=()=>{if(history.state?.atlasOverlay===active)history.back();ref.current?.close();onClose();};
  useEffect(()=>{
    if(!active)return;
    const dialog=ref.current!;
    restore.current=document.activeElement as HTMLElement;
    const scroll=window.scrollY;
    const oldOverflow=document.body.style.overflow;
    document.body.style.overflow='hidden';
    dialog.showModal();
    const back=()=>{if(history.state?.atlasOverlay!==active)onClose();};window.addEventListener('popstate',back);
    return ()=>{window.removeEventListener('popstate',back);dialog.close();document.body.style.overflow=oldOverflow;(restore.current?.getClientRects().length?restore.current:document.querySelector<HTMLElement>('.mobile-about-entry'))?.focus({preventScroll:true});window.scrollTo(0,scroll);};
  },[active]);
  return <dialog ref={ref} className={`personal-dialog ${active==='transmission'?'transmission-dialog':active==='about'?'about-dialog':active==='resume'?'resume-dialog':''}`} aria-labelledby="personal-dialog-title" onCancel={e=>{e.preventDefault();close();}} onKeyDown={e=>{
    if(e.key!=='Tab')return;
    const items=[...e.currentTarget.querySelectorAll<HTMLElement>('a[href],button:not(:disabled),iframe,[tabindex="0"]')].filter(node=>node.getClientRects().length);
    const first=items[0],last=items[items.length-1];
    if(!first)return;
    if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
    else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
  }} onClick={e=>{if(e.target===e.currentTarget)close();}}><div className="personal-dialog-shell"><header className="personal-dialog-bar"><span id="personal-dialog-title">{active==='about'?'About':active==='contact'?'Contact me':active==='transmission'?'A small transmission':'Resume'}</span><button className="dialog-close system-button" onClick={close} aria-label="Close dialog">×</button></header><div className="personal-dialog-body" key={active}>{active==='about'?<><h2>Zeheng Wu.</h2><Biography onLaunch={()=>{close();onLaunch?.();}}/><div className="personal-actions"><button className="system-button" onClick={()=>{markOverlay('contact');onChange?.('contact');}}>Contact me</button><button className="system-button" onClick={()=>{markOverlay('resume');onChange?.('resume');}}>Resume</button></div></>:active==='contact'?<Contact/>:active==='resume'?<Resume/>:active==='transmission'?<p className="transmission-body">Some conversations become constellations.</p>:null}</div></div></dialog>;
}
