import type {ReactNode} from 'react';
import {projectSlots,projectNumber} from './projects';
import {ProjectConceptImage} from './ProjectConceptImage';
import {ContactIcon} from './ContactIcons';
import './project-opening.css';

// One ordering rule for every project: title and subtitle, collage, then prose.
export function ProjectOpening({slug,heroClass,labelClass='project-opening-label',subtitleClass,subtitle,sectionLabel,lead,children}:{slug:string;heroClass:string;labelClass?:string;subtitleClass:string;subtitle:string;sectionLabel?:string;lead?:ReactNode;children?:ReactNode}){
 const index=projectSlots.findIndex(project=>project.slug===slug),project=projectSlots[index];
 if(!project)return null;
 return <div className="project-opening-group">
  <header className={`${heroClass} project-opening`}>
   <p className={labelClass}>PROJECT / {projectNumber(index)}{project.type?` · ${project.type}`:''}</p>
   <h1 data-section-label={sectionLabel}>{project.title}</h1><p className={subtitleClass}>{subtitle}</p>
   {project.sourceUrl&&<a className="system-button project-source-link" href={project.sourceUrl} target="_blank" rel="noopener noreferrer"><ContactIcon kind="GitHub"/>View source ↗</a>}
  </header>
  {lead}
  <ProjectConceptImage slug={slug}/>
  {children&&<div className="project-introduction">{children}</div>}
 </div>;
}
