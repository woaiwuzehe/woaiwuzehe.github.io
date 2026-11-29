// Upright vector artboard on the same 1:2 horizontal axis as the cinema screen.
// All editing marks live in board coordinates, so the geometry stays editable.
export function DesignRepairDevice(){
  const accent='#e50070';
  return <svg className="device" data-device="designrepair-artboard" viewBox="20 12 280 246" fill="none" stroke="#171717" strokeWidth="1.05" strokeLinejoin="round" aria-hidden="true">
    <defs><pattern id="dr-board-edge" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M0 0v4" stroke="#999c92" strokeWidth=".5"/></pattern></defs>
    <path d="M60 108 240 18v120L60 228Z" transform="translate(14 12)" fill="#292b27" opacity=".16" stroke="none"/>
    <path d="m240 18 7 4v120l-7-4Z" fill="#8c8f85" strokeWidth="1.4"/>
    <path d="m60 228 180-90 7 4-180 90Z" fill="#dddeda" strokeWidth="1.4"/>
    <path d="m60 228 180-90 7 4-180 90Z" fill="url(#dr-board-edge)" stroke="none"/>
    <g transform="matrix(1 -.5 0 1 60 108)">
      <rect width="180" height="120" fill="#fafaf7" strokeWidth="1.65"/>
      <path d="M0 15h180" stroke="#a8aaa1" strokeWidth=".8"/>
      <path d="M8 5h5v5H8Zm10 0h5v5h-5Zm10 0h5v5h-5Z" fill="#dddeda" strokeWidth=".7"/>
      <path d="M43 7h36m54 0h28" stroke="#a8aaa1" strokeWidth=".8"/>
      {/* A few vector primitives and text-like strokes, not a process diagram. */}
      <path d="M17 30h37m-37 5h25" stroke="#73766c" strokeWidth="1"/>
      <circle cx="153" cy="32" r="9" fill="#dddeda" strokeWidth="1"/>
      <path d="M16 48h149" stroke="#b5b5af" strokeDasharray="3 4" strokeWidth=".7"/>
      <rect data-edit="before" x="24" y="48" width="40" height="28" stroke="#b5b5af" strokeDasharray="3 3" strokeWidth=".85"/>
      <rect data-edit="after" x="98" y="48" width="40" height="28" fill="#fff" stroke={accent} strokeWidth="1.5"/>
      {[[98,48],[138,48],[98,76],[138,76]].map(([x,y])=><rect key={`${x}-${y}`} x={x-2} y={y-2} width="4" height="4" fill="#fff" stroke={accent} strokeWidth="1"/>)}
      <path d="M70 62h21m-5-4 5 4-5 4" stroke={accent} strokeWidth="1.3"/>
      {/* Measured edge spacing: extension lines, end ticks and dimension line. */}
      <path d="M64 83v16m34-16v16M64 94h34m-30-3-4 3 4 3m26-6 4 3-4 3" stroke={accent} strokeWidth=".9"/>
      <path d="M17 107h28m6 0h11m90-50v36m-4-4 4 4 4-4" stroke="#c1c3b9" strokeWidth=".75"/>
    </g>
  </svg>;
}
