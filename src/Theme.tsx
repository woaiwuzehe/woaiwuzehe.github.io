import {createContext,useContext,useEffect,useState,type ReactNode} from 'react';
import {SettingsButton,SettingIcon} from './SettingsButton';
import './theme.css';
type Theme='light'|'dark';
const stored=()=>{try{return localStorage.getItem('atlas-theme');}catch{return null;}};
const ThemeContext=createContext<{theme:Theme;toggle:()=>void}|null>(null);
export function ThemeProvider({children}:{children:ReactNode}){
 const [theme,setTheme]=useState<Theme>(()=>document.documentElement.dataset.theme==='dark'?'dark':'light');
 useEffect(()=>{
  const media=matchMedia('(prefers-color-scheme: dark)');
  const sync=()=>{const choice=stored();setTheme(choice==='light'||choice==='dark'?choice:media.matches?'dark':'light');};
  media.addEventListener('change',sync);window.addEventListener('storage',sync);
  return()=>{media.removeEventListener('change',sync);window.removeEventListener('storage',sync);};
 },[]);
 useEffect(()=>{document.documentElement.dataset.theme=theme;document.documentElement.style.colorScheme=theme;document.querySelector('meta[name="theme-color"]')?.setAttribute('content',theme==='dark'?'#242629':'#ffffff');},[theme]);
 function toggle(){const next=theme==='light'?'dark':'light';try{localStorage.setItem('atlas-theme',next);}catch{/* Keep the choice in shared memory when storage is blocked. */}setTheme(next);}
 return <ThemeContext.Provider value={{theme,toggle}}>{children}</ThemeContext.Provider>;
}
export function ThemeToggle(){
 const context=useContext(ThemeContext);if(!context)throw new Error('ThemeToggle requires ThemeProvider');
 return <SettingsButton className="theme-toggle" label={context.theme==='light'?'Switch to dark mode':'Switch to light mode'} pressed={context.theme==='dark'} onClick={context.toggle}><SettingIcon kind={context.theme==='light'?'sun':'moon'}/></SettingsButton>;
}
