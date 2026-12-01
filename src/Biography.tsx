import {useId} from 'react';
import {personal} from './personal';
export function Biography({onLaunch}:{onLaunch:()=>void}){
 const help=useId();
 return <div className="intro">{personal.biography.map(paragraph=><p className="personal-bio" key={paragraph}>{paragraph.includes('in orbit')?<>{paragraph.slice(0,paragraph.indexOf('in orbit'))}<button type="button" className="orbit-launch" aria-describedby={help} onClick={onLaunch}>in orbit</button>{paragraph.slice(paragraph.indexOf('in orbit')+8)}</>:paragraph}</p>)}<span className="orbit-help" id={help}>Launch a small satellite</span></div>;
}
