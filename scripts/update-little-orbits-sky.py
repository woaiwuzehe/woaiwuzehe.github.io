"""Apply the shared presentation to the explicitly authorized local product repo.
No backend, credentials, database or private data is modified.
"""
from pathlib import Path
import shutil

root = Path(r'E:\jev-little-star')
front = root / 'frontend'
here = Path(__file__).resolve().parents[1]
path = front / 'main.tsx'
s = path.read_text(encoding='utf-8')
if "import { SharedSky, SkySheet }" in s:
    raise SystemExit('Already applied; refusing to repeat transformations.')
backup = here / 'artifacts/little-orbits-product-main-before-sky.tsx'
backup.write_text(s, encoding='utf-8')
s = s.replace("import './style.css';", "import './style.css';\nimport { SharedSky, SkySheet } from './SharedSky';\nimport './sky-product.css';")
s = s.replace("className={motion ? 'app' : 'app still'}", "className={motion ? 'app sky-product' : 'app still sky-product'}")
s = s.replace("return mode === 'demo' ? t(member.slot === 1 ? '我的星球' : '小满的星球') : member.name;", "return mode === 'demo' ? (language === 'en' ? (member.slot === 1 ? 'You' : 'Robin') : t(member.slot === 1 ? '我的星球' : '小满的星球')) : member.name;")
a=s.index('        <div className="intro">');b=s.index("        {mode === 'demo'",a)
s=s[:a]+s[b:]
a=s.index('        <section className="universe"');b=s.index('        {!space && !loading',a)
s=s[:a]+'''        <SharedSky people={[me, friend].map((member,i)=>({
          id:member?.id??`empty-${i}`,name:member?memberName(member):(i===0?'You':'A nearby planet'),
          label:i===0?t('查看我的星球'):t('查看朋友的星球'),
          onOpen:()=>member?setSelected(member):i===0?openEditor():void issueInvite(),
          art:<Planet scene={member?.status.scene??{...defaultScene,theme:i===0?'apricot':'lavender'}} empty={!member} avatarType={member?.avatar_type} label={member?memberName(member):'An empty planet'}/>,
        }))} actions={<>
          <button className="primary" onClick={openEditor}>{t('更新我的星球')}</button>
          <button className="primary" disabled={busy||!me||!friend?.status.text||(space?.satellites??[]).some(s=>s.sender_id===me?.id&&s.recipient_id===friend?.id&&s.status_version===friend?.status.version)} onClick={()=>friend&&void changeSatellite(friend)}>{t('Send a satellite')}</button>
        </>} notice={notice}/>
''' + s[b:]
# Existing business handlers, version clocks and provider boundary are retained.
a=s.index('  useEffect(() => {\n    if (!modal && !selected) return;');b=s.index('  const me =',a)
s=s[:a]+s[b:]
a=s.index('        <div\n          className="overlay"');b=s.index("            {modal === 'satellite'",a)
s=s[:a]+'''        <SkySheet titleId="dialog-title" onClose={close} busy={busy} kind={modal==='edit'?'editor':modal==='avatar'?'avatar-dialog':'detail'}>
''' + s[b:]
s=s.replace('          </section>\n        </div>\n      )}', '        </SkySheet>\n      )}')
path.write_text(s,encoding='utf-8')
for name in ['SharedSky.tsx','shared-sky.css']:
    shutil.copyfile(here/'src/little-orbits-art'/name,front/name)
shutil.copyfile(here/'scripts/sky-product.css',front/'sky-product.css')
# Default English only when no saved language choice exists.
p=front/'i18n.ts';lang=p.read_text(encoding='utf-8')
lang=lang.replace("localStorage.getItem('orbits-language') === 'en' ? 'en' : 'zh'", "localStorage.getItem('orbits-language') === 'zh' ? 'zh' : 'en'")
lang=lang.replace("    return 'zh';", "    return 'en';")
p.write_text(lang,encoding='utf-8')
print('Updated product presentation; business handlers and private data preserved.')
