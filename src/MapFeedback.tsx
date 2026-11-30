import { useEffect, useState } from 'react';
import { HalftoneTerrain } from './HalftoneTerrain';
import { projectSlots as projects } from './projects';

export function useMapMotion() {
  const [choice, setChoice] = useState<boolean|null>(() => {const saved=localStorage.getItem('atlas-motion');return saved===null?null:saved==='on';});
  const [reduced, setReduced] = useState(() => matchMedia('(prefers-reduced-motion: reduce)').matches);
  const [visible, setVisible] = useState(() => !document.hidden);
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const change = () => setReduced(media.matches);
    const visibility = () => setVisible(!document.hidden);
    media.addEventListener('change', change);
    document.addEventListener('visibilitychange', visibility);
    return () => { media.removeEventListener('change', change); document.removeEventListener('visibilitychange', visibility); };
  }, []);
  const enabled=choice??!reduced;
  return { running: enabled && visible, enabled, reduced,
    toggle: () => {localStorage.setItem('atlas-motion',enabled?'off':'on');setChoice(!enabled);},
  };
}

// Authored, fixed patterns: these indicate navigation selection only.
const patterns = projects.map(project=>project.tapePattern);
export function PunchTape({ active }: { active: number | null }) {
  return <div className="punch-tape" aria-hidden="true"><div className="tape-caption"><span>INDEX / {active === null ? '—' : `0${active + 1}`}</span><span>NAVIGATION STUDY</span></div><div className="tape-reader"><div className="tape-track" style={{width:`${patterns.length*100}%`, transform: `translateX(-${(active ?? 0) * 100/patterns.length}%)` }}>{patterns.map((pattern, i) => <div style={{width:`${100/patterns.length}%`}} className={`tape-group ${active === i ? 'selected' : ''}`} key={pattern}><span className="tape-number">0{i + 1}</span><div className="tape-holes">{[...pattern].map((bit, n) => <i className={bit === '1' ? 'punched' : ''} key={n}/>)}</div></div>)}</div><span key={active ?? 'idle'} className={`tape-head ${active === null ? '' : 'reading'}`}/></div></div>;
}

const loop = 'M170 190 Q300 140 500 275 Q665 170 835 215 Q950 400 750 535 Q500 650 250 565 Q40 410 170 190Z';
const segments = ['M250 565 Q40 410 170 190','M170 190 Q300 140 500 275','M500 275 Q665 170 835 215','M750 535 Q500 650 250 565','M835 215 Q950 400 750 535'];
export function MapFeedback({ active, orbit }: { active: number | null; orbit?:string|null }) {
  return <>
    <HalftoneTerrain/>
    <svg className={`feedback-loop ${active === null ? '' : 'has-selection'}`} viewBox="0 0 1000 700" preserveAspectRatio="none" aria-hidden="true">
      <path className="feedback-route" d={orbit??loop}/>
      <rect className="loop-dot" x="-2" y="-2" width="4" height="4" style={{ offsetPath: `path('${orbit??loop}')` }}/>
      {active !== null && <g key={active}><path className="selected-segment" d={segments[projects[active].mapSlot]}/><rect className="signal-dot" x="-2" y="-2" width="4" height="4" style={{ offsetPath: `path('${segments[projects[active].mapSlot]}')` }}/></g>}
    </svg>
  </>;
}
