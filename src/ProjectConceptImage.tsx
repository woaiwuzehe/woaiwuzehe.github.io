import {projects} from './projects';
import {siteUrl} from './site-paths';
import './project-concept-image.css';

// Optional data: a project without an image adds no element or reserved space.
export function ProjectConceptImage({slug}:{slug:string}){
 const image=projects.find(project=>project.slug===slug)?.conceptImage;
 if(!image)return null;
 return <figure className="project-concept">
  <img src={siteUrl(image.src)} alt={image.alt} width={image.width} height={image.height} decoding="async"/>
  {(image.caption||image.credits)&&<figcaption>{image.caption}{image.credits&&<span>{image.caption?' · ':''}{image.credits}</span>}</figcaption>}
 </figure>;
}
