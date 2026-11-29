from pathlib import Path
import shutil
root=Path(r'E:\jev-little-star');here=Path(__file__).resolve().parents[1]
p=root/'frontend/Satellite.tsx';s=p.read_text(encoding='utf-8')
if 'cancelFlight: cancel' not in s:s=s.replace('    fly,\n    flyingId,','    fly,\n    cancelFlight: cancel,\n    flyingId,')
p.write_text(s,encoding='utf-8')
p=root/'frontend/main.tsx';s=p.read_text(encoding='utf-8')
s=s.replace('const { fly, flyingId, flightLayer, animationAllowed }', 'const { fly, flyingId, flightLayer, animationAllowed, cancelFlight }')
s=s.replace("onClick={()=>{sessionStorage.removeItem('orbits-demo');", "onClick={()=>{cancelFlight();sessionStorage.removeItem('orbits-demo');")
p.write_text(s,encoding='utf-8')
for name in ['SharedSky.tsx','shared-sky.css']:shutil.copyfile(here/'src/little-orbits-art'/name,root/'frontend'/name)
print('Shared UI synchronized; reset also cancels any active satellite flight.')
