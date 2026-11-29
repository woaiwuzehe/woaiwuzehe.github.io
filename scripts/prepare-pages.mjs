import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve('dist');
const base=(process.env.PAGES_BASE_PATH||'/').replace(/\/?$/,'/');
async function files(directory){const result=[];for(const e of await readdir(directory,{withFileTypes:true})){if(e.isSymbolicLink())throw new Error('Publish output must not contain symlinks.');const p=path.join(directory,e.name);result.push(...(e.isDirectory()?await files(p):[p]));}return result;}
// Local documentation and import diagnostics are retained in source, never shipped.
for(const file of await files(root)){
  const relative=path.relative(root,file).replaceAll('\\','/');
  if(relative.startsWith('movie2song/eval/')||/\.(?:xlsx|xls)$/i.test(file)||['normalized_answers.csv','import_manifest.json'].includes(path.basename(file))||file.endsWith('.md')||relative==='movie2song/import-info.json')await unlink(file);
}
const html=await readFile(path.join(root,'index.html'),'utf8');
for(let i=1;i<=5;i++){
  const number=String(i).padStart(2,'0'),directory=path.join(root,'projects',`project-${number}`);
  await mkdir(directory,{recursive:true});
  const title=i===1?'DesignRepair':i===2?'Goal Mode':i===4?'Movie2Song':i===5?'Little Orbits':`Project ${number}`;
  let entry=html.replace(/<title>.*?<\/title>/,`<title>${title} — Zeheng Wu</title>`);
  if(i===4)entry=entry.replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Movie2Song: Matching film scenes to songs by story and mood.">');
  if(i===2)entry=entry.replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Goal Mode: A coding-agent runtime with goal controls and completion checks.">');
  if(i===5)entry=entry.replace(/<meta name="description"[^>]*>/,'<meta name="description" content="Little Orbits — A shared space for two people to post how they’re doing.">');
  if(i===1)entry=entry.replace(/<meta name="description"[^>]*>/,'<meta name="description" content="DesignRepair — Training a model to make precise SVG edits.">');
  await writeFile(path.join(directory,'index.html'),entry);
}
await writeFile(path.join(root,'404.html'),html);
await writeFile(path.join(root,'.nojekyll'),'');
await writeFile(path.join(root,'deploy-meta.json'),JSON.stringify({base,routes:Array.from({length:5},(_,i)=>`projects/project-${String(i+1).padStart(2,'0')}/`)},null,2)+'\n');
const issues=[];
for(const file of await files(root)){
  if(/^\.env(?:\.|$)/.test(path.basename(file)))issues.push(`${path.relative(root,file)}: environment file`);
  if(/\.(?:xlsx|xls)$/i.test(file)||['normalized_answers.csv','import_manifest.json'].includes(path.basename(file)))issues.push(`${path.relative(root,file)}: private human source`);
  const text=await readFile(file,'utf8');
  // Compressed image bytes can coincidentally spell "x:\\y"; inspect printable
  // metadata runs in binaries, while auditing all text in executable/data files.
  const pathText=/\.(?:html|js|css|json|svg|txt|map)$/i.test(file)?text:[...text.matchAll(/[\x20-\x7e]{12,}/g)].map(m=>m[0]).join('\n');
  if(/\b[A-Z]:[\\/]+[\w]|\/(?:Users|home|workspace)\//i.test(pathText))issues.push(`${path.relative(root,file)}: local absolute path`);
  if(/\bsk-(?:proj-|svcacct-)?[a-zA-Z0-9_-]{20,}|\bgh[pousr]_[A-Za-z0-9_]{20,}|github_pat_[A-Za-z0-9_]{20,}/.test(text))issues.push(`${path.relative(root,file)}: possible credential`);
  if(/\.(?:json|html|js)$/i.test(file)&&/participant-[a-f0-9]{10}|"(?:annotator|participant_id|respondent_id|raw_choice)"\s*:/.test(text))issues.push(`${path.relative(root,file)}: individual survey record`);
}
if(issues.length)throw new Error('Publish audit failed (values withheld):\n'+issues.join('\n'));
const preview=JSON.parse(await readFile(path.join(root,'movie2song/movie2song-preview.json'),'utf8'));
const media=JSON.parse(await readFile(path.join(root,'movie2song/scene-media.json'),'utf8'));
const covers=JSON.parse(await readFile(path.join(root,'movie2song/covers-manifest.json'),'utf8'));
if(preview.schema_version!==2||preview.scenes.length!==2||preview.pair.length!==2)throw new Error('Movie2Song two-scene export missing.');
for(const scene of preview.scenes)await readFile(path.join(root,'movie2song',media[scene.scene_id]?.path||scene.image));
for(const song of preview.pair){
  if(!/^https:\/\//.test(song.listen_url||''))throw new Error(`Movie2Song Listen link missing: ${song.song_id}`);
  if(covers[song.song_id])await readFile(path.join(root,'movie2song',covers[song.song_id].image));
}
const pipelineFile=path.join(root,'movie2song/movie2song-pipeline.json');
try{
  const pipeline=JSON.parse(await readFile(pipelineFile,'utf8'));
  for(const collection of [pipeline.public_resources?.covers||{},pipeline.public_resources?.scenes||{}])for(const item of Object.values(collection))if(item){
    const asset=path.resolve(root,'movie2song',item.path);
    if(!asset.startsWith(path.resolve(root,'movie2song')+path.sep))throw new Error('Pipeline asset outside public directory');
    await readFile(asset);
  }
}catch(error){if(error.code!=='ENOENT'||error.path!==pipelineFile)throw error;}
const repair=JSON.parse(await readFile(path.join(root,'designrepair/designrepair-preview.json'),'utf8'));
if(repair.schema_version!==1||repair.cases.length!==4)throw new Error('DesignRepair case snapshot missing');
for(const item of repair.cases)for(const name of Object.values(item.assets)){
  const file=path.resolve(root,'designrepair',name);
  if(!file.startsWith(path.resolve(root,'designrepair')+path.sep))throw new Error('DesignRepair asset outside public directory');
  await readFile(file);
}
console.log(`Pages output ready at ${base}: 5 direct-entry routes, Movie2Song and DesignRepair previews verified; no environment files, credential patterns or local absolute paths.`);
