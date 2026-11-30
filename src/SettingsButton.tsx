import {useId,type ReactNode} from 'react';
import './settings.css';
export function SettingsButton({label,pressed,onClick,children,className=''}:{label:string;pressed?:boolean;onClick:()=>void;children:ReactNode;className?:string}){
 const id=useId();
 return <button type="button" className={`system-button icon-button settings-button ${className}`} aria-label={label} aria-pressed={pressed} aria-describedby={id} onClick={onClick}>{children}<span className="action-tooltip" id={id} role="tooltip">{label}</span></button>;
}
export function SettingIcon({kind}:{kind:'sun'|'moon'|'play'|'pause'}){
 return <svg width="18" height="18" viewBox="0 0 18 18" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="miter" aria-hidden="true" focusable="false">
  {kind==='sun'?<><path d="M7 5h4v2h2v4h-2v2H7v-2H5V7h2ZM9 1v2m0 12v2M1 9h2m12 0h2M3 3l2 2m8 8 2 2M3 15l2-2m8-8 2-2"/></>:kind==='moon'?<path d="M9 2H6v2H4v2H2v6h2v2h2v2h6v-2h2v-2h2V9h-3v2H9V9H7V5h2Z"/>:kind==='play'?<path d="M3 2h3v2h3v2h3v2h3v2h-3v2H9v2H6v2H3Z" fill="currentColor" stroke="none"/>:<path d="M3 2h4v14H3Zm8 0h4v14h-4Z" fill="currentColor" stroke="none"/>}
 </svg>;
}
