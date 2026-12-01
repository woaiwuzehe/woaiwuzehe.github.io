import {Biography} from './Biography';
import {markOverlay} from './Overlay';
import {ThemeProvider,ThemeToggle} from './Theme';
import {SettingsButton,SettingIcon} from './SettingsButton';
import {OpenProjectIcon} from './ActionIcons';
import {ProjectSections,ProjectContentsSlot} from './ProjectSections';
import {ProjectOpening} from './ProjectOpening';
import {DesignIntoMotion} from './DesignIntoMotion';
import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { Device } from './Device';
import { projects, projectSlots, collageProjects, unpublishedProjects, projectUrl, projectNumber, type Project } from './projects';
import './style.css';
import './atlas.css';
import './map-layout.css';
import './feedback.css';
import './poster.css';
import './project-windows.css';
import './workstation.css';
import './personal.css';
import './five-projects.css';
import './sidebar-type.css';
import './home-alignment.css';
import './palette.css';
import './satellite.css';
import { Satellite } from './Satellite';
import { personal } from './personal';
import { PersonalDialogs, type PersonalDialog } from './PersonalDialogs';
import { ArchiveWindow } from './ArchiveWindow';
import { MapFeedback, PunchTape, useMapMotion } from './MapFeedback';
import { profile } from './profile';
import { Movie2Song } from './Movie2Song';
import { LittleOrbits } from './LittleOrbits';
import { DesignRepair } from './DesignRepair';
import { GoalMode } from './GoalMode';
import { MobileConstellation } from './MobileConstellation';
import { currentRoute, siteUrl } from './site-paths';

import './mobile-experience.css';

const SCROLL = 'atlas-scroll';
const FOCUS = 'atlas-focus';
function saveAtlas() {
  if (currentRoute() === '/') {
    sessionStorage.setItem(SCROLL, String(window.scrollY));
    const element = document.activeElement;
    sessionStorage.setItem(FOCUS, element?.id || element?.closest('.island')?.querySelector('.island-entry')?.id || '');
  }
}
function Link({ href, children, ...props }: React.AnchorHTMLAttributes<HTMLAnchorElement> & { href: string }) {
  return <a {...props} href={siteUrl(href)} onClick={e => {
    props.onClick?.(e);
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || !href.startsWith('/')) return;
    e.preventDefault(); saveAtlas();
    if (href === '/' && currentRoute() === '/projects/project-04' && !sessionStorage.getItem(FOCUS)?.endsWith('project-04')) sessionStorage.setItem(FOCUS, 'index-project-04');
    history.pushState({}, '', siteUrl(href)); window.dispatchEvent(new PopStateEvent('popstate'));
  }}>{children}</a>;
}
function OpenProjectLink({project}:{project:Project}){
  const tooltip=React.useId();
  if(project.placeholder&&!project.conceptImage)return null;
  return <Link className="window-link icon-button" href={projectUrl(project)} aria-label={project.placeholder?`View ${project.title} collage`:`Open ${project.title} project`} aria-describedby={tooltip}><OpenProjectIcon/><span className="action-tooltip" id={tooltip} role="tooltip">{project.placeholder?'View collage':'Open project'}</span></Link>;
}
function Atlas() {
  const [launch,setLaunch]=useState(0);
  const [safeRoute,setSafeRoute]=useState<string|null>(null);
  const [personalDialog,setPersonalDialog]=useState<PersonalDialog|null>(null);
  const motion = useMapMotion();
  const [avatarMissing, setAvatarMissing] = useState(false);
  const hasPortrait=Object.keys(import.meta.glob('/public/images/*.{png,jpg,jpeg,webp}')).includes(`/public${profile.avatar}`);
  const leaveTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(leaveTimer.current), []);
  const [hover, setHover] = useState<number | null>(null);
  const [focus, setFocus] = useState<number | null>(null);
  const [mobileActive,setMobileActive]=useState<number|null>(()=>{try{const n=JSON.parse(sessionStorage.getItem('atlas-mobile-state')||'{}').selected;return Number.isInteger(n)&&n>=0&&n<projectSlots.length?n:null;}catch{return null;}});
  const openPersonal=(value:PersonalDialog)=>{markOverlay(value);setPersonalDialog(value);};
  const active = mobileActive ?? hover ?? focus;
  const interaction = (i: number) => ({
    onMouseEnter: () => { clearTimeout(leaveTimer.current); setMobileActive(null); setHover(i); },
    onMouseLeave: () => { clearTimeout(leaveTimer.current); leaveTimer.current = setTimeout(() => setHover(null), 220); },
    onFocus: () => { clearTimeout(leaveTimer.current); setHover(null); setMobileActive(null); setFocus(i); },
    onBlur: (e: React.FocusEvent<HTMLElement>) => { if (!e.currentTarget.contains(e.relatedTarget)) setFocus(null); },
  });
  const selectPlaceholder=(i:number)=>{setMobileActive(i);setFocus(i);if(matchMedia('(max-width:760px)').matches)document.querySelector('.mobile-map-viewport')?.scrollIntoView({block:'nearest'});};
  return <main className={`atlas ${motion.running ? 'motion-running' : 'motion-paused'}`} id="main-content" tabIndex={-1}>
    <header className="mobile-home-bar"><button type="button" className="mobile-about-entry" aria-label="About Zeheng Wu" onClick={()=>openPersonal('about')}><strong>Zeheng Wu<span>.</span></strong><span>About ↗</span></button><div className="mobile-home-settings"><SettingsButton className="motion-toggle" label={motion.enabled?'Pause motion':'Enable motion'} pressed={motion.enabled} onClick={motion.toggle}><SettingIcon kind={motion.enabled?'pause':'play'}/></SettingsButton><ThemeToggle/></div></header>
    <aside className="sidebar">
      <header className="profile-heading"><h1>Zeheng Wu<span>.</span></h1>{hasPortrait&&!avatarMissing&&<img className="avatar" src={siteUrl(profile.avatar)} alt={profile.avatarAlt} width="150" height="150" onError={() => setAvatarMissing(true)} />}</header>
      <Biography onLaunch={()=>setLaunch(value=>value+1)}/>
      <div className="personal-actions"><button className="system-button" onClick={()=>openPersonal('contact')}>Contact me</button><button className="system-button" onClick={()=>openPersonal('resume')}>Resume</button></div>
      <nav aria-label="Project index"><table className="project-index"><caption className="project-slot-count">{projectSlots.length} project slots · {projects.length} write-ups</caption><colgroup><col className="date-col"/><col className="name-col"/><col className="type-col"/></colgroup><thead><tr><th scope="col">#date</th><th scope="col">#name</th><th scope="col">#type</th></tr></thead><tbody>{projectSlots.map((p, i) => <tr key={p.slug} className={active === i ? 'highlight' : ''} {...interaction(i)}><td>{p.year || '—'}</td><td>{p.placeholder?<button type="button" id={`index-${p.slug}`} className={`index-link placeholder-index ${active===i?'highlight':''}`} onClick={()=>selectPlaceholder(i)}>{p.title}</button>:<Link id={`index-${p.slug}`} href={projectUrl(p)} className={`index-link ${active === i ? 'highlight' : ''}`} aria-describedby={`intro-${p.slug}`}>{p.title}</Link>}</td><td><span className={p.type ? `type-tag has-type ${['project-01','project-02','future-project-05'].includes(p.slug)?'research-type':''}` : 'type-tag'}>{p.type || '—'}</span></td></tr>)}</tbody></table></nav>
      <PunchTape active={active}/>
      <div className="sidebar-bottom"><div className="mini-axis"><svg viewBox="0 0 80 65" fill="none" stroke="currentColor" aria-hidden="true"><path d="M35 36V7m0 29L8 51m27-15 29 15M32 12l3-5 3 5M13 46l-5 5 7 0m43 0h6l-3-5" /><circle cx="35" cy="36" r="3" fill="#df0069" stroke="none" /></svg><span>ALWAYS UNDER CONSTRUCTION</span></div></div>
    </aside>
    <section className="map" aria-label="Project constellation"><header className="map-header map-toolbar" aria-label="Atlas controls"><SettingsButton className="motion-toggle" label={motion.enabled?'Pause motion':'Enable motion'} pressed={motion.enabled} onClick={motion.toggle}><SettingIcon kind={motion.enabled?'pause':'play'}/></SettingsButton><ThemeToggle/></header>
      <div className="map-frame"><div className="ruler ruler-top">000　　　010　　　020　　　030　　　040　　　050　　　060　　　070　　　080　　　090</div><div className="ruler ruler-left">090　　　080　　　070　　　060　　　050　　　040　　　030　　　020　　　010</div>
        <div className="map-title"><h2>Constellation</h2><p>Selected explorations.</p></div>
        <svg className="terrain" viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true"><path d="m145 155 94-53 132 12 72-21 110 45 138 4 122 47 83 76-32 80 25 81-101 46-58 79-147 25-94-34-133 37-84-42-132-9-61-68 29-94-21-101Z" /></svg>
        <MapFeedback active={active} orbit={safeRoute}/>
        {launch>0&&<Satellite launch={launch} motion={motion.running} dialogOpen={personalDialog!==null} onOpen={()=>openPersonal('transmission')} onRoute={setSafeRoute}/>}
        <span className="map-note note-a">FIELD NOTES<br />Software, tools,<br />and studies.</span><span className="map-note note-b">N ↑<br />PROJECT POSITIONS<br />ARE ILLUSTRATIVE</span>
        <div className="islands">{projectSlots.map((p, i) => <article className={`island island-${p.mapSlot} ${active === i ? 'highlight' : ''}`} key={p.slug} {...interaction(i)}>{p.placeholder?<button type="button" id={`island-${p.slug}`} className="island-entry placeholder-entry" aria-label={`View ${p.title} information`} aria-pressed={active===i} onClick={()=>selectPlaceholder(i)}><span className="illustration-region" role="img" aria-label={p.illustrationAlt}><span className="island-coord" aria-hidden="true">PROJECT / {projectNumber(i)} · {p.coordinate}</span><Device kind={p.illustration} /></span></button>:<Link id={`island-${p.slug}`} className="island-entry" href={projectUrl(p)} aria-label={`View ${p.title}`} aria-describedby={`intro-${p.slug}`}><span className="illustration-region" role="img" aria-label={p.illustrationAlt}><span className="island-coord" aria-hidden="true">PROJECT / {projectNumber(i)} · {p.coordinate}</span><Device kind={p.illustration} /></span></Link>}<ArchiveWindow project={p} link={p.placeholder&&!p.conceptImage?null:<OpenProjectLink project={p}/>}/></article>)}</div>
        <div className="scale"><span>0</span><span>25</span><span>50 M</span><i /></div><span className="drawing-note">ISOMETRIC PROJECTION<br />ILLUSTRATIVE STUDIES / NOT TO SCALE</span>
      </div>
      <MobileConstellation selected={mobileActive} onSelect={setMobileActive} projectLink={p=>p.placeholder&&!p.conceptImage?null:<Link className="system-button" href={projectUrl(p)}>View project ↗</Link>} satellite={launch>0?<Satellite launch={launch} motion={motion.running} dialogOpen={personalDialog!==null} onOpen={()=>openPersonal('transmission')} onRoute={setSafeRoute}/>:undefined}/>
    </section>
    <footer className="atlas-footer sidebar-footer"><span>© {new Date().getFullYear()} Zeheng Wu</span><span>PORTFOLIO / V.02</span></footer>
    <footer className="atlas-footer map-footer"><span><i /> OPEN FOR EXPLORATION</span><span className="map-interaction-hint">HOVER TO DISCOVER · CLICK TO ENTER ↗</span></footer>
    <PersonalDialogs active={personalDialog} onClose={()=>setPersonalDialog(null)} onChange={setPersonalDialog} onLaunch={()=>setLaunch(value=>value+1)}/>
  </main>;
}
function CollagePage({project}:{project:Project}){
 return <div className="project-page research-project concept-only-project"><div className="project-layout">
  <nav className="project-top" aria-label="Project navigation"><Link href="/">← Back to Constellation</Link><span className="project-navigation-title">{project.title}</span><ProjectContentsSlot/><div className="project-top-actions"><span className="project-count">PROJECT / {projectNumber(projectSlots.findIndex(p=>p.slug===project.slug))}</span><ThemeToggle/></div></nav><div className="project-top-rule" aria-hidden="true"/>
  <main id="main-content" tabIndex={-1}><ProjectOpening slug={project.slug} heroClass="project-hero" subtitleClass="project-summary" subtitle={project.summary}/><div className="concept-project-device" role="img" aria-label={project.illustrationAlt}><Device kind={project.illustration}/></div></main>
 </div></div>;
}
function ProjectPage({ project, index }: { project: Project; index: number }) {
  const movie = project.slug === 'project-04';
  const little = project.slug === 'project-05';
  const repair = project.slug === 'project-01';
  const goal = project.slug === 'project-02';
  const motion = project.slug === 'future-project-05';
  const next = projects[(index + 1) % projects.length];
  const previous = projects[(index - 1 + projects.length) % projects.length];
  return <div className={`project-page ${movie ? 'movie-project' : little ? 'little-project' : repair || goal || motion ? 'research-project' : 'placeholder-project'}`}><div className="project-layout">
    <nav className="project-top" aria-label="Project navigation"><Link href="/">{movie || little || repair || goal || motion ? '← Back to Constellation' : '← Back to Atlas'}</Link><span className="project-navigation-title">{project.title}</span><ProjectContentsSlot/><div className="project-top-actions"><span className="project-count">{projectNumber(index)} / {String(projects.length).padStart(2,'0')}</span><ThemeToggle/></div></nav><div className="project-top-rule" aria-hidden="true"/>
    <ProjectSections slug={project.slug}/>
    <main id="main-content" tabIndex={-1}>

      {movie ? <Movie2Song/> : little ? <LittleOrbits/> : repair ? <DesignRepair/> : goal ? <GoalMode/> : motion ? <DesignIntoMotion/> : <ProjectOpening slug={project.slug} heroClass="project-hero" subtitleClass="project-summary" subtitle={project.summary}><Link className="system-button" href="/">Back to Atlas</Link></ProjectOpening>}
    </main>
    <footer className="project-bottom"><Link className="previous-project" href={projectUrl(previous)}>← Previous: {previous.title}</Link><Link className="next-project" href={projectUrl(next)}>Next: {next.title} →</Link></footer>
  </div></div>;
}
function App() {
  const [path, setPath] = useState(currentRoute);
  const initial = useRef(true);
  useEffect(() => {
    history.scrollRestoration = 'manual';
    const change = () => setPath(currentRoute());
    window.addEventListener('popstate', change);
    window.addEventListener('pagehide', saveAtlas);
    return () => { window.removeEventListener('popstate', change); window.removeEventListener('pagehide', saveAtlas); };
  }, []);
  const index = projects.findIndex(p => path === projectUrl(p) || path === `${projectUrl(p)}/`);
  const project = projects[index] || collageProjects.find(p=>path===projectUrl(p)||path===`${projectUrl(p)}/`);
  const unpublished=unpublishedProjects.find(p=>path===projectUrl(p)||path===`${projectUrl(p)}/`);
  useEffect(() => {
    if (path !== '/') return;
    const remember = () => { if (currentRoute() === '/') sessionStorage.setItem(SCROLL, String(window.scrollY)); };
    window.addEventListener('scroll', remember, { passive: true });
    return () => window.removeEventListener('scroll', remember);
  }, [path]);
  useLayoutEffect(() => {
    document.title = path === '/' ? 'Zeheng Wu — Constellation' : project ? `${project.title} — Zeheng Wu` : unpublished ? `${unpublished.title} — Zeheng Wu` : 'Project not found — Zeheng Wu';
    let description=document.querySelector<HTMLMetaElement>('meta[name="description"]');
    if(!description){description=document.createElement('meta');description.name='description';document.head.append(description);}
    description.content=project?.summary || 'Selected software and AI engineering projects by Zeheng Wu.';
    const first = initial.current; initial.current = false;
    if (path === '/') {
      const id = sessionStorage.getItem(FOCUS);
      if (!first && id) document.getElementById(id)?.focus({ preventScroll: true });
      window.scrollTo(0, Number(sessionStorage.getItem(SCROLL) || 0));
    } else {
      window.scrollTo(0, 0);
      if (!first) document.getElementById('main-content')?.focus({ preventScroll: true });
    }
  }, [path, project]);
  return <><a className="skip-link" href="#main-content">Skip to content</a>{path === '/' ? <Atlas /> : project ? (project.placeholder?<CollagePage key={project.slug} project={project}/>:<ProjectPage key={project.slug} project={project} index={index} />) : unpublished ? <div className="not-found"><nav className="project-top"><Link href="/">← Back to Constellation</Link></nav><main id="main-content" tabIndex={-1}><h1>{unpublished.title}</h1><p>This project is not published.</p><Link href="/">Return to Constellation →</Link></main></div> : <div className="not-found"><nav className="project-top"><Link href="/">← Back to Atlas</Link><span>404 / UNMAPPED</span></nav><main id="main-content" tabIndex={-1}><p className="eyebrow">OUTSIDE THE CONSTELLATION</p><h1>Project not found.</h1><p>This project address does not exist. The index lists all {projects.length} projects.</p><Link href="/">Return to Atlas →</Link></main></div>}</>;
}
createRoot(document.getElementById('root')!).render(<React.StrictMode><ThemeProvider><App /></ThemeProvider></React.StrictMode>);
