import {useId} from 'react';

// Shared 1:2 axes, thin plinth and down-right shadow.
export function DesignRepairDevice(){
 const hatch=useId(),accent='#e50070';
 return <svg className="device" data-device="designrepair-workbench" viewBox="20 12 280 246" fill="none" stroke="#171717" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">
  <defs><pattern id={hatch} width="5" height="5" patternUnits="userSpaceOnUse"><path d="m0 5 5-5" stroke="#a9aba2" strokeWidth=".5"/></pattern></defs>
  <path d="M42 183 157 125 278 185 163 244Z" transform="translate(11 7)" fill="#242622" opacity=".22" stroke="none"/>
  <g data-workbench-base="">
   <path d="M42 183 157 125 278 185 163 244Z" fill="#fafaf7" strokeWidth="1.6"/>
   <path d="M42 183v7l121 61v-7Z" fill="#777a70" strokeWidth="1.3"/>
   <path d="m163 244 115-59v7l-115 59Z" fill="#d1d3ca" strokeWidth="1.3"/>
   <path d="m163 244 115-59v7l-115 59Z" fill={`url(#${hatch})`} stroke="none"/>
   <path d="m65 182 92-46 96 48" stroke="#d3d5cd" strokeWidth=".6"/>
  </g>
  <path d="M89 143v42l12 6v-42m119 6v40l12 6v-40" fill="#dedfd8" stroke="#75786e"/>
  <path d="M49.2 121.2 171.6 182v7L49.2 128.2Z" fill="#8c8f85" strokeWidth="1.3"/>
  <path d="M171.6 182 277.6 128.8v7L171.6 189Z" fill="#d2d4ca" strokeWidth="1.3"/>
  <g data-drawing-board="" transform="matrix(.95 .475 -.95 .475 156 68)">
   <rect width="128" height="112" fill="#fff" strokeWidth="1.7"/>
   <path d="M0 10h128" stroke="#b7b9af" strokeWidth=".8"/>
   <path d="M9 19h28m-28 5h19" stroke="#83867b"/>
   <circle cx="105" cy="25" r="9" fill="#dddeda"/>
   <path d="M12 44h105" stroke="#aeb1a5" strokeDasharray="3 3" strokeWidth=".8"/>
   <rect x="18" y="44" width="30" height="26" stroke="#b2b4ac" strokeDasharray="3 3"/>
   <rect x="66" y="44" width="32" height="26" fill="#f5f5f0" strokeWidth="1.2"/>
   {[[66,44],[98,44],[66,70],[98,70]].map(([x,y])=><rect key={`${x}-${y}`} x={x-2} y={y-2} width="4" height="4" fill="#fff" stroke={accent}/>) }
   <path d="M51 57h10m-4-3 4 3-4 3M48 78v14m18-14v14M48 87h18" stroke={accent} strokeWidth="1.2"/>
   <path d="M12 98h22m6 0h12m53-18v18m-4-4 4 4 4-4" stroke="#afb2a6" strokeWidth=".8"/>
  </g>
  <g data-editing-stylus="" strokeWidth="1.35">
   <path d="m181 125 46-69 5 4-45 70Z" fill="#373a32" opacity=".12" stroke="none"/>
   <path d="m180 110 44-68 7 5-44 67Z" fill="#fafaf7"/>
   <path d="m227 44 4 3-44 67-3-2Z" fill="#b6b9af" stroke="none"/>
   <path d="m180 110-2 10 9-6Z" fill="#55594d"/>
   <path d="m224 42 7 5m-45 53 7 5m-4-10 7 5m27-44-11 17"/>
   <circle cx="178" cy="120" r="2" fill={accent} stroke="none"/>
  </g>
 </svg>;
}
