from pathlib import Path
import shutil
root=Path(r'E:\jev-little-star')
here=Path(__file__).resolve().parents[1]
p=root/'frontend/main.tsx';s=p.read_text(encoding='utf-8')
a=s.index('        {notice && (');b=s.index('        {error && !modal',a)
s=s[:a]+s[b:]
needle='<div className="demo-banner">'
s=s.replace(needle,needle+'''<button onClick={()=>{sessionStorage.removeItem('orbits-demo');const initial=demoSpace();spaceRef.current=initial;setSpace(initial);setNotice('Demo reset.');setModal(null);setSelected(null);}}>Reset demo</button>''',1)
p.write_text(s,encoding='utf-8')
shutil.copyfile(here/'scripts/sky-product.css',root/'frontend/sky-product.css')
print('Removed duplicate notification overlay; added isolated product Demo reset.')
