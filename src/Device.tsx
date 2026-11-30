import { DesignRepairDevice } from './DesignRepairDevice';
import { GoalModeDevice } from './GoalModeDevice';
import { DesignIntoMotionDevice } from './DesignIntoMotionDevice';

function Box({x,y,w=45,h=50,d=27}: {x:number;y:number;w?:number;h?:number;d?:number}) {
 return <g><path d={`M${x},${y} l${w},${-w/2} ${d},${d/2} -${w},${w/2} Z`} fill="url(#hatch)"/><path d={`M${x},${y} v${h} l${d},${d/2} v-${h} Z`} fill="#dddeda" strokeWidth="1.4"/><path d={`M${x+d},${y+d/2} l${w},${-w/2} v${h} l-${w},${w/2} Z`} fill="url(#lines)" strokeWidth="1.4"/></g>;
}
export function Device({kind}: {kind:number}) {
 if(kind===8)return <DesignIntoMotionDevice/>;
 if(kind===7)return <GoalModeDevice/>;
 if(kind===6)return <DesignRepairDevice/>;
 if(kind===5)return <svg className="device" viewBox="20 12 280 246" fill="none" stroke="#171717" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">
   {/* Same two 1:2 axes and down-right lighting as the adjacent devices; a thin reference sheet, not a plinth. */}
   <g data-reference-plane="">
     <path d="M42 183 157 125 278 185 163 244Z" fill="#fafaf7" stroke="#b5b5af" strokeWidth=".7"/>
     <path d="M42 183v3l121 61v-3m0 3 115-59v-3" stroke="#c4c6bd" strokeWidth=".6"/>
     {[.2,.4,.6,.8].map(t=><g key={t} stroke="#deded7" strokeWidth=".5"><path d={`M${42+115*t} ${183-58*t}l121 60`}/><path d={`M${42+121*t} ${183+60*t}l115-58`}/></g>)}
   </g>
   <g fill="#d2d3cd" stroke="none"><ellipse cx="122" cy="174" rx="35" ry="13" transform="rotate(26.565 122 174)"/><ellipse cx="215" cy="203" rx="33" ry="12" transform="rotate(26.565 215 203)"/></g>
   <path d="M143 111Q183 101 192 132" stroke="#c4c6bd" strokeDasharray="3 5" strokeWidth=".65"/>
   <g data-sphere="large">
     <circle cx="111" cy="94" r="44" fill="#fff" strokeWidth="1.65"/>
     <path d="M127 52A44 44 0 0 1 80 125Q137 138 127 52Z" fill="#dddeda" stroke="none"/>
     <circle cx="111" cy="94" r="44" strokeWidth="1.65"/>
     <ellipse cx="96" cy="80" rx="9" ry="4" transform="rotate(-25 96 80)" stroke="#73766c" strokeWidth=".8"/>
     <path d="M117 107q9-4 17 1M84 104q3-3 7-1" stroke="#8c8f85" strokeWidth=".8"/>
   </g>
   <g data-sphere="small">
     <circle cx="205" cy="150" r="41" fill="#f4f4f0" strokeWidth="1.65"/>
     <path d="M220 112A41 41 0 0 1 176 179Q230 191 220 112Z" fill="#dddeda" stroke="none"/>
     <circle cx="205" cy="150" r="41" strokeWidth="1.65"/>
     <ellipse cx="192" cy="140" rx="7" ry="3.5" transform="rotate(-25 192 140)" stroke="#73766c" strokeWidth=".8"/>
     <path d="M207 161q10-5 17 0M186 166q3-2 6 0" stroke="#8c8f85" strokeWidth=".8"/>
   </g>
 </svg>;
 return <svg className="device" viewBox="20 12 280 246" fill="none" stroke="currentColor" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">
  <defs><pattern id={`unused-${kind}`} width="4" height="4" patternUnits="userSpaceOnUse"/><pattern id="hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(30)"><rect width="5" height="5" fill="#fff" stroke="none"/><path d="M0 0V5" stroke="#acaca7" strokeWidth=".5"/></pattern><pattern id="lines" width="5" height="4" patternUnits="userSpaceOnUse"><rect width="5" height="4" fill="#f4f4f0" stroke="none"/><path d="M0 0H5" stroke="#999" strokeWidth=".45"/></pattern></defs>
  <path d="M58 189 171 133 280 187 167 247Z" fill="#20211f" stroke="none" opacity=".65" transform="translate(10 7)"/>
  <path d="M42 183 157 125 278 185 163 244Z" fill="#fff" strokeWidth="1.65"/><path d="M42 183v8l121 61v-8Z" fill="#292b27" strokeWidth="1.4"/><path d="m163 244 115-59v8l-115 59Z" fill="#8c8f85" strokeWidth="1.4"/>
  {Array.from({length:9},(_,i)=><path key={i} d={`M${55+i*13} ${190+i*6.5} l110 -55`} stroke="#d2d2cc" strokeWidth=".5"/>)}
  {kind===0&&<><path d="m87 169 75-37 77 38-76 38Z" strokeDasharray="3 3"/>{[[87,141],[150,110],[155,174],[218,143]].map(([x,y],i)=><g key={i}><Box x={x-15} y={y-30} w={30} d={23} h={40}/><path d={`M${x-9} ${y-38}v-18l16-8 18 9v17M${x+7} ${y-64}v24`}/><circle cx={x+13} cy={y-13} r="2"/></g>)}<path d="m105 135 53-26 61 30M112 155l43 21 58-29" strokeDasharray="3 3"/><path d="M159 100V59m-12 6 12-6 12 6-12 6Z"/><circle cx="159" cy="49" r="5" fill="#e50070" stroke="none"/></>}
  {kind===1&&<>{[[92,128,74],[135,104,98],[178,123,95],[220,147,65]].map(([x,y,h],i)=><g key={i}><Box x={x} y={y} w={28} d={24} h={h}/>{Array.from({length:6},(_,j)=><path key={j} d={`m${x+29} ${y+22+j*9} 15-7m-15 10 7-3`} />)}</g>)}<path d="m85 214 59-30 76 37M78 218v-20m157-25 13-7v-42" stroke="#e50070"/><circle cx="248" cy="120" r="3" fill="#e50070"/></>}
  {kind===2&&<><Box x={80} y={139} w={115} d={57} h={50}/><path d="m91 132 1-63 91-45 0 62Z" fill="#fff"/><path d="m98 123 0-49 77-38v49Z" fill="url(#lines)"/><path d="m104 103 12-7 7-16 10 20 11-34 10 15 14-7" stroke="#e50070" strokeWidth="1.7"/><path d="m120 160 54-27 27 13-54 27Z" fill="url(#hatch)"/>{[0,1,2,3].map(i=><path key={i} d={`m${87+i*10} ${154+i*5} v23 l6 3v-23Z`}/>)}<path d="m197 131 23-12v-31m-6 3 6-3 6 3-6 3Z"/></>}
  {kind===3&&<>
    {/* Screen and records share the existing platform's two 1:2 isometric axes. */}
    <path d="m87 194 106-53 46 23-106 53Z" fill="#292b27" opacity=".16" stroke="none"/>
    <path d="M87 166v28l6 3v-28Zm105-52v28l6 3v-28Z" fill="#8c8f85" strokeWidth="1.4"/>
    <path d="m80 196 12-6 13 6-12 6Zm105-53 12-6 13 6-12 6Z" fill="#dddeda"/>
    <path d="m62 96 160-80 5 3-160 80Z" fill="#dddeda" strokeWidth="1.4"/>
    <path d="m222 16 5 3v86l-5-3Z" fill="#73766c" strokeWidth="1.4"/>
    <path d="m62 96 160-80v86l-160 80Z" fill="#e0e1dc" strokeWidth="1.65"/>
    <path d="m69 100 146-73v69l-146 73Z" fill="#fff" strokeWidth="1.4"/>
    <path d="m69 100 146-73v5l-146 73Zm0 64 146-73v5l-146 73Z" fill="#292b27" stroke="none"/>
    <path d="m82 143 36-18 23 3 31-30 29-7" stroke="#c4c6bd" strokeWidth=".65"/>
    {/* Low sleeves, two dark vinyl surfaces, and one restrained signal point. */}
    {[[140,207],[208,173]].map(([x,y],i)=><g key={i} transform={`translate(${x} ${y})`}>
      <path d="m-36-1 35-17 37 18-35 18Z" fill="#fff" strokeWidth="1.25"/>
      <path d="m-36-1 37 19v3l-37-19Zm37 19 35-18v3L1 21Z" fill="#b9bcb1" strokeWidth=".85"/>
      <ellipse cy="2" rx="27" ry="13.5" fill="#171817" strokeWidth="1.4"/>
      <ellipse rx="27" ry="13.5" fill="#292b27" strokeWidth="1.4"/>
      <ellipse rx="22" ry="11" stroke="#8c8f85" strokeWidth=".65"/>
      <ellipse rx="17" ry="8.5" stroke="#8c8f85" strokeWidth=".55"/>
      <ellipse rx="8" ry="4" fill="#f4f4f0" strokeWidth=".75"/>
      <ellipse rx="2.5" ry="1.5" fill={i===0?'#e50070':'#292b27'} stroke="none"/>
    </g>)}
  </>}
  {kind===4&&<><Box x={94} y={142} w={92} d={44} h={44}/><path d="m83 117 94-47 68 34-94 47Z" fill="#fff" strokeWidth="1.5"/><path d="m83 117v9l68 34v-9Zm68 34 94-47v9l-94 47Z" fill="#73766c"/><path d="M110 129V85m27 57V71m39 56V53m39 54V73" strokeWidth="2"/><path d="m104 83 72-36 52 26-72 36Z" fill="url(#hatch)" strokeWidth="1.5"/><path d="m118 166 58-29 30 15-58 29Z" fill="#292b27"/><path d="M176 53V26m-8 5 8-5 8 5-8 4Z"/><circle cx="176" cy="22" r="3" fill="#e50070" stroke="none"/></>}
  <path d="M37 221h25m-12-12v25M260 98h16m-8-8v16" stroke="#b5b5af" strokeWidth=".65"/>
 </svg>;
}

