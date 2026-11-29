export function GoalModeDevice(){return <svg className="device" viewBox="20 12 280 246" fill="none" stroke="#171717" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">
  <path d="M63 192 172 138 281 192 172 247Z" fill="#20211f" opacity=".25" stroke="none"/>
  <path d="M42 183 157 125 278 185 163 244Z" fill="#fafaf7" strokeWidth="1.5"/><path d="M42 183v6l121 61v-6Z" fill="#292b27"/><path d="m163 244 115-59v6l-115 59Z" fill="#aeb0a8"/>
  <g transform="matrix(.92 .46 -.92 .46 156 62)">
    <path d="M-12-12H100V133H-12Z" fill="#fff" strokeWidth="1.8"/><path d="M-12 133v8H100v-8" fill="#d9dad4"/>
    {Array.from({length:9},(_,i)=><g key={i} fill="#777"><rect x="-7" y={i*14} width="4" height="5"/><rect x="90" y={i*14} width="4" height="5"/></g>)}
    <path d="M44 12v102" stroke="#96988f" strokeDasharray="3 4"/>
    {[15,52,89].map((y,i)=><g key={y}><rect x="13" y={y} width="62" height="22" fill={i===1?'#e2e3dc':'#f5f5f0'} strokeWidth="1.8"/><path d={`M21 ${y+8}h26m-26 6h37`} stroke="#777"/></g>)}
  </g>
  <path d="m194 192 40-20v-57l-40 20Z" fill="#e2e3dc" strokeWidth="1.6"/><path d="m187 188 7 4v-57l-7-4Z" fill="#777a70"/><path d="m187 131 40-20 7 4-40 20Z" fill="#fff"/>
  <path d="m202 152 7 8 15-26" stroke="#ce176c" strokeWidth="2"/>
  <path d="m204 173 19-9" stroke="#898c82"/><path d="m91 104 18-9 16 8-18 9Z" fill="#fff"/><path d="m102 101 2-1m3 3 2-1" stroke="#ce176c" strokeWidth="3"/>
</svg>}
