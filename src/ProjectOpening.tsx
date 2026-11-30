import type {ReactNode} from 'react';
import {projectSlots,projectNumber} from './projects';
import {ProjectConceptImage} from './ProjectConceptImage';
import './project-opening.css';

// One ordering rule for every project: title and subtitle, collage, then prose.
export function ProjectOpening({slug,heroClass,labelClass='project-opening-label',subtitleClass,subtitle,children}:{slug:string;heroClass:string;labelClass?:string;subtitleClass:string;subtitle:string;children?:ReactNode}){
 const index=projectSlots.findIndex(project=>project.slug===slug),project=projectSlots[index];
 if(!project)return null;
 return <div className="project-opening-group">
  <header className={`${heroClass} project-opening`}>
   <p className={labelClass}>PROJECT / {projectNumber(index)}{project.type?` · ${project.type}`:''}</p>
   <h1>{project.title}</h1><p className={subtitleClass}>{subtitle}</p>
  </header>
  <ProjectConceptImage slug={slug}/>
  {children&&<div className="project-introduction">{children}</div>}
 </div>;
}
