import {useEffect,useState} from 'react';
import './theme.css';
type Theme='light'|'dark';
const stored=()=>{try{return localStorage.getItem('atlas-theme');}catch{return null;}};
export function ThemeToggle(){
 const [theme,setTheme]=useState<Theme>(()=>document.documentElement.dataset.theme==='dark'?'dark':'light');
 useEffect(()=>{
  const media=matchMedia('(prefers-color-scheme: dark)');
  const sync=()=>{const choice=stored();setTheme(choice==='light'||choice==='dark'?choice:media.matches?'dark':'light');};
  media.addEventListener('change',sync);window.addEventListener('storage',sync);
  return()=>{media.removeEventListener('change',sync);window.removeEventListener('storage',sync);};
 },[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#242629':'#ffffff');},[theme]);
 function toggle(){const next=theme==='light'?'dark':'light';try{localStorage.setItem('atlas-theme',next);}catch{/* Keep the choice for this page when storage is blocked. */}setTheme(next);}
 return <button className="system-button theme-toggle" type="button" aria-label={`Theme: ${theme==='light'?'Light':'Dark'}`} aria-pressed={theme==='dark'} onClick={toggle}>Theme: {theme==='light'?'Light':'Dark'}</button>;
}
