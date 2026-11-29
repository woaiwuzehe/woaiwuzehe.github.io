import { useEffect, useLayoutEffect, useRef, useState } from 'react';

interface Point{x:number;y:number}
interface Orbit{path:string;normalized:string;park:Point}
// Route the existing orbit's waypoints through available space. The 44px target,
// not just the tiny drawing, must clear every foreground link and title.
function safeOrbit(frame:HTMLElement):Orbit|null{
  const bounds=frame.getBoundingClientRect(),w=frame.clientWidth,h=frame.clientHeight;
  const step=Math.max(8,Math.sqrt(w*h/16000)),cols=Math.floor((w-56)/step)+1,rows=Math.floor((h-56)/step)+1;
  if(cols<2||rows<2)return null;
  const point=(n:number)=>({x:28+(n%cols)*step,y:28+Math.floor(n/cols)*step});
  const obstacles=[...frame.querySelectorAll<HTMLElement>('.project-window,.island-entry,.map-title h2,.map-title p,.scale,.drawing-note')].filter(n=>n.getClientRects().length).map(n=>{
    const b=n.getBoundingClientRect();return{x:b.x-bounds.x-26,y:b.y-bounds.y-26,right:b.right-bounds.x+26,bottom:b.bottom-bounds.y+26};
  });
  const free=new Uint8Array(cols*rows);
  for(let n=0;n<free.length;n++){const p=point(n);free[n]=obstacles.some(b=>p.x>b.x&&p.x<b.right&&p.y>b.y&&p.y<b.bottom)?0:1;}
  const nearest=(target:Point,allowed:Uint8Array)=>{let best=-1,distance=Infinity;for(let n=0;n<allowed.length;n++){if(!allowed[n])continue;const p=point(n),d=(p.x-target.x)**2+(p.y-target.y)**2;if(d<distance){distance=d;best=n;}}return best;};
  const seed=nearest({x:w-32,y:32},free);if(seed<0)return null;
  const neighbors=(n:number)=>[n%cols? n-1:-1,n%cols<cols-1?n+1:-1,n>=cols?n-cols:-1,n<free.length-cols?n+cols:-1].filter(v=>v>=0);
  const connected=new Uint8Array(free.length),queue=[seed];connected[seed]=1;
  for(let i=0;i<queue.length;i++)for(const n of neighbors(queue[i]))if(free[n]&&!connected[n]){connected[n]=1;queue.push(n);}
  const targets=[[.17,.27],[.5,.39],[.835,.31],[.75,.76],[.25,.81]].map(([x,y])=>nearest({x:x*w,y:y*h},connected));
  const anchors=[seed,...targets.filter((n,i,a)=>n!==seed&&a.indexOf(n)===i),seed];
  const nodes:number[]=[];
  for(let i=1;i<anchors.length;i++){
    const start=anchors[i-1],end=anchors[i],parent=new Int32Array(free.length);parent.fill(-1);parent[start]=start;const work=[start];
    for(let j=0;j<work.length&&parent[end]<0;j++)for(const n of neighbors(work[j]))if(connected[n]&&parent[n]<0){parent[n]=work[j];work.push(n);}
    if(parent[end]<0)continue;
    const part=[end];while(part[part.length-1]!==start)part.push(parent[part[part.length-1]]);
    nodes.push(...part.reverse().slice(nodes.length?1:0));
  }
  const points=nodes.map(point).filter((p,i,a)=>!i||i===a.length-1||(p.x-a[i-1].x)*(a[i+1].y-p.y)!==(p.y-a[i-1].y)*(a[i+1].x-p.x));
  const path=(sx:number,sy:number)=>points.map((p,i)=>`${i?'L':'M'}${(p.x*sx).toFixed(2)} ${(p.y*sy).toFixed(2)}`).join(' ')+' Z';
  return{path:path(1,1),normalized:path(1000/w,700/h),park:point(seed)};
}

export function Satellite({launch,motion,dialogOpen,onOpen,onRoute}:{launch:number;motion:boolean;dialogOpen:boolean;onOpen:()=>void;onRoute:(route:string)=>void}){
  const button=useRef<HTMLButtonElement>(null),guide=useRef<SVGPathElement>(null),phase=useRef(0);
  const [orbit,setOrbit]=useState<Orbit|null>(null),[hover,setHover]=useState(false),[focus,setFocus]=useState(false),[highlight,setHighlight]=useState(false);
  const [compact,setCompact]=useState(()=>matchMedia('(max-width:760px), (pointer:coarse)').matches);
  const [reduced,setReduced]=useState(()=>matchMedia('(prefers-reduced-motion:reduce)').matches);
  useEffect(()=>{
    const a=matchMedia('(max-width:760px), (pointer:coarse)'),b=matchMedia('(prefers-reduced-motion:reduce)');
    const change=()=>{setCompact(a.matches);setReduced(b.matches);};a.addEventListener('change',change);b.addEventListener('change',change);
    return()=>{a.removeEventListener('change',change);b.removeEventListener('change',change);};
  },[]);
  useLayoutEffect(()=>{
    const frame=button.current?.closest<HTMLElement>('.map-frame,.mobile-map-viewport');if(!frame)return;
    let pending=0;const update=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(()=>{const value=safeOrbit(frame);setOrbit(value);if(value)onRoute(value.normalized);});};
    const observer=new ResizeObserver(update);observer.observe(frame);frame.querySelectorAll('.project-window,.island-entry,.map-title').forEach(n=>observer.observe(n));update();
    return()=>{observer.disconnect();cancelAnimationFrame(pending);};
  },[onRoute]);
  useEffect(()=>{
    if(!launch||!orbit)return;
    setHighlight(true);if(launch>1||compact){button.current?.focus({preventScroll:true});if(compact)button.current?.scrollIntoView({block:'center',behavior:'auto'});}
    const timer=setTimeout(()=>setHighlight(false),1400);return()=>clearTimeout(timer);
  },[launch,compact,Boolean(orbit)]);
  const parked=!motion||compact||reduced;
  useEffect(()=>{
    const node=button.current,path=guide.current;if(!node||!path||!orbit)return;
    const length=path.getTotalLength();let request=0,last=performance.now();
    const position=()=>{const p=parked?orbit.park:path.getPointAtLength(phase.current*length);node.style.left=`${p.x}px`;node.style.top=`${p.y}px`;};position();
    node.dataset.moving=String(!parked&&!hover&&!focus&&!dialogOpen);
    if(parked||hover||focus||dialogOpen)return;
    const tick=(now:number)=>{if(!document.hidden){phase.current=(phase.current+(now-last)/28000)%1;position();}last=now;request=requestAnimationFrame(tick);};request=requestAnimationFrame(tick);
    return()=>cancelAnimationFrame(request);
  },[orbit,parked,hover,focus,dialogOpen]);
  return <><svg className="satellite-guide" aria-hidden="true"><path ref={guide} d={orbit?.path??'M0 0'}/></svg><button ref={button} className={`satellite ${highlight?'satellite-highlight':''}`} style={{visibility:orbit?'visible':'hidden'}} type="button" aria-label="Still in orbit. Open a small transmission" aria-describedby="satellite-hint" onMouseEnter={()=>setHover(true)} onMouseLeave={()=>setHover(false)} onFocus={()=>setFocus(true)} onBlur={()=>setFocus(false)} onClick={onOpen}>
    <svg width="24" height="24" viewBox="0 0 24 24" shapeRendering="crispEdges" aria-hidden="true"><g stroke="#171717" strokeWidth="1" fill="#fff"><path d="M8 8h8v8H8Z"/><path d="M1 9h6v7H1Zm16 0h6v7h-6Z" fill="#777"/><path d="M3 9v7m2-7v7m14-7v7m2-7v7M1 12h6m10 0h6M7 12h1m8 0h1M12 8V4m-2 1 2-2 2 2M10 16l-2 3m6-3 2 3"/><path d="M10 10h4v4h-4Z"/></g><rect x="11" y="1" width="2" height="2" fill="#d50065"/></svg>
    <span id="satellite-hint" className={`satellite-hint ${compact?'always-visible':''}`}>Still in orbit.</span>
  </button></>;
}
