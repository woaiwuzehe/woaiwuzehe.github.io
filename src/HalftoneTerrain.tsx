import { useEffect, useRef } from 'react';

const bayer=[0,48,12,60,3,51,15,63,32,16,44,28,35,19,47,31,8,56,4,52,11,59,7,55,40,24,36,20,43,27,39,23,2,50,14,62,1,49,13,61,34,18,46,30,33,17,45,29,10,58,6,54,9,57,5,53,42,26,38,22,41,25,37,21];
const fields=[
  {x:1.035,y:.13,rx:.3,ry:.28,phase:2.1,gain:1.4},
  {x:-.075,y:.98,rx:.31,ry:.29,phase:.4,gain:1.4},
  // A light horizontal footnote between the lower projects, biased toward Project 05.
  {x:.6,y:1.01,rx:.16,ry:.13,phase:1.3,gain:.36},
];
const smooth=(a:number,b:number,v:number)=>{const t=Math.max(0,Math.min(1,(v-a)/(b-a)));return t*t*(3-2*t);};
interface Zone{x:number;y:number;w:number;h:number;ellipse:boolean}

// Static monochrome edge terrain. No timers, drift state, color fields or random noise.
export function HalftoneTerrain(){
  const ref=useRef<HTMLCanvasElement>(null);
  useEffect(()=>{
    const canvas=ref.current,sheet=canvas?.parentElement;if(!canvas||!sheet)return;
    let pending=0;
    const draw=()=>{
      const bounds=canvas.getBoundingClientRect(),width=bounds.width,height=bounds.height;if(!width||!height)return;
      const ratio=Math.min(devicePixelRatio||1,2,Math.sqrt(2_000_000/(width*height)));
      canvas.width=Math.round(width*ratio);canvas.height=Math.round(height*ratio);
      const context=canvas.getContext('2d');if(!context)return;
      context.imageSmoothingEnabled=false;context.fillStyle=getComputedStyle(document.documentElement).getPropertyValue('--terrain-dot').trim()||'#252525';
      const zones:Zone[]=[];
      sheet.querySelectorAll<HTMLElement>('.illustration-region,.project-window,.map-title,.island-coord,.scale,.drawing-note,.mobile-map-node').forEach(node=>{
        if(!node.getClientRects().length)return;
        const rect=node.getBoundingClientRect(),ellipse=node.classList.contains('illustration-region');
        if(ellipse){
          const drawing=node.querySelector('svg')!.getBoundingClientRect(),scale=Math.min(drawing.width/280,drawing.height/246),w=284*scale,h=248*scale;
          zones.push({x:drawing.x-bounds.x+drawing.width/2-w/2,y:drawing.y-bounds.y+drawing.height/2-h/2,w,h,ellipse});
        }else zones.push({x:rect.x-bounds.x,y:rect.y-bounds.y,w:rect.width,h:rect.height,ellipse});
      });
      const step=3.5,dot=Math.max(1,Math.round(1.5*ratio));let count=0;
      for(let row=0,y=1;y<height;row++,y+=step)for(let col=0,x=1;x<width;col++,x+=step){
        let density=0;
        for(const field of fields){
          const dx=(x/width-field.x)/field.rx,dy=(y/height-field.y)/field.ry,angle=Math.atan2(dy,dx);
          const radius=Math.hypot(dx,dy)/(1+.09*Math.sin(3*angle+field.phase)+.05*Math.cos(5*angle));
          if(radius>1.3)continue;
          const bands=.8+.2*Math.cos(radius*20+.8*Math.sin(angle*3+field.phase));
          density+=Math.exp(-2.25*radius*radius)*field.gain*bands;
        }
        density=Math.min(.92,Math.max(0,density-.055));if(density<.008)continue;
        for(const zone of zones){
          if(zone.ellipse){const r=Math.hypot((x-zone.x-zone.w/2)/(zone.w/2),(y-zone.y-zone.h/2)/(zone.h/2));density*=smooth(.98,1.23,r);}
          else{const dx=Math.max(zone.x-x,0,x-zone.x-zone.w),dy=Math.max(zone.y-y,0,y-zone.y-zone.h);density*=smooth(4,24,Math.hypot(dx,dy));}
          if(density<.008)break;
        }
        if(density<=(bayer[(row%8)*8+col%8]+.5)/64)continue;
        context.fillRect(Math.round(x*ratio),Math.round(y*ratio),dot,dot);count++;
      }
      canvas.dataset.points=String(count);canvas.dataset.ready='true';
    };
    const schedule=()=>{cancelAnimationFrame(pending);pending=requestAnimationFrame(draw);};
    const observer=new ResizeObserver(schedule);observer.observe(sheet);
    const themeObserver=new MutationObserver(schedule);themeObserver.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
    sheet.querySelectorAll('.illustration-region,.project-window,.map-title').forEach(node=>observer.observe(node));
    window.addEventListener('resize',schedule);schedule();
    return()=>{observer.disconnect();themeObserver.disconnect();window.removeEventListener('resize',schedule);cancelAnimationFrame(pending);};
  },[]);
  return <canvas className="halftone-terrain" ref={ref} aria-hidden="true"/>;
}
