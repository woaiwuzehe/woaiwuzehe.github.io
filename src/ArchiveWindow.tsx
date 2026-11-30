import type { ReactNode } from 'react';
import type { Project } from './projects';

// One workstation-window specification, shared by all archive entries.
export function ArchiveWindow({project,link,idPrefix=''}: {project:Project;link?:ReactNode;idPrefix?:string}) {
  return <section className="project-window" aria-labelledby={`${idPrefix}window-${project.slug}`}>
    <h3 id={`${idPrefix}window-${project.slug}`} className="window-bar"><svg className="file-icon" viewBox="0 0 12 14" aria-hidden="true">{project.slug==='project-01'?<g fill="none" stroke="currentColor" strokeWidth="1"><path d="M2 3h5M2 3v6"/><path d="M1 2h2v2H1Zm5 0h2v2H6ZM1 8h2v2H1Z"/><path d="m4 12 1-3 4-4 2 2-4 4-3 1Zm4-6 2 2M5 9l2 2"/></g>:<path d="M1 1h7l3 3v9H1ZM8 1v3h3M3 7h6M3 9h6" fill="none" stroke="currentColor"/>}</svg><span>{project.title}</span></h3>
    <div className="window-body"><p id={`${idPrefix}intro-${project.slug}`}>{project.summary}</p>{(project.type||link)&&<div className="window-status">{project.type&&<span className="window-type">{project.type}</span>}{link}</div>}</div>
  </section>;
}
