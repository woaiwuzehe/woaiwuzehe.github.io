import {readFile,writeFile,mkdir,readdir,unlink} from 'node:fs/promises';
import path from 'node:path';
import ts from 'typescript';
const root=path.resolve('dist');
const base=(process.env.PAGES_BASE_PATH||'/').replace(/\/?$/,'/');
async function files(directory){const result=[];for(const e of await readdir(directory,{withFileTypes:true})){if(e.isSymbolicLink())throw new Error('Publish output must not contain symlinks.');const p=path.join(directory,e.name);result.push(...(e.isDirectory()?await files(p):[p]));}return result;}
// Local documentation and import diagnostics are retained in source, never shipped.
for(const file of await files(root)){
  const relative=path.relative(root,file).replaceAll('\\','/');
  if(relative.startsWith('movie2song/eval/')||/\.(?:xlsx|xls)$/i.test(file)||['normalized_answers.csv','import_manifest.json'].includes(path.basename(file))||file.endsWith('.md')||relative==='movie2song/import-info.json')await unlink(file);
}
const html=await readFile(path.join(root,'index.html'),'utf8');
// Reuse the existing TS compiler to load the pure manifest, rather than duplicate titles or order.
const compiled=ts.transpileModule(await readFile('src/projects.ts','utf8'),{compilerOptions:{module:ts.ModuleKind.ESNext,target:ts.ScriptTarget.ES2022}}).outputText;
const {projects,unpublishedProjects,projectSlots,collageProjects}=await import('data:text/javascript;base64,'+Buffer.from(compiled).toString('base64'));
const routeProjects=[...projects,...unpublishedProjects,...collageProjects];
const escape=value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
for(const project of routeProjects){
  if(!/^(?:project-\d{2}|future-project-05)$/.test(project.slug))throw new Error('Invalid project route');
  const directory=path.join(root,'projects',project.slug);
  await mkdir(directory,{recursive:true});
  let entry=html.replace(/<title>.*?<\/title>/,`<title>${escape(project.title)} — Zeheng Wu</title>`);
  entry=entry.replace(/<meta name="description"[^>]*>/,`<meta name="description" content="${escape(project.published||project.conceptImage?project.summary:'This project is not published.')}">`);
  await writeFile(path.join(directory,'index.html'),entry);
}
await writeFile(path.join(root,'404.html'),html);
await writeFile(path.join(root,'.nojekyll'),'');
await writeFile(path.join(root,'deploy-meta.json'),JSON.stringify({base,slotCount:projectSlots.length,readableCount:projects.length,slots:projectSlots.map((p,i)=>({id:p.slug,title:p.title,number:i+1,readable:!p.placeholder})),routes:routeProjects.map(p=>`projects/${p.slug}/`),publicProjects:projects.map((p,i)=>({slug:p.slug,title:p.title,number:i+1,year:p.year,type:p.type}))},null,2)+'\n');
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
const study=JSON.parse(await readFile(path.join(root,'designrepair/designrepair-study.json'),'utf8'));
const finalStudy=JSON.parse(await readFile(path.join(root,'designrepair/designrepair-final.json'),'utf8'));
for(const group of ['base','direct','feedback-mixed']){
  const row=study.rows[group],final=finalStudy.rows.find(row=>row.group===group);
  if(!row||!final||row.n!==study.n||row.success!==final.success||row.strict!==final.strict)throw new Error('DesignRepair frozen results disagree');
}
const studyImages=[...study.cases.flatMap(item=>item.figures.map(figure=>figure.image)),...finalStudy.examples.flatMap(item=>[item.original_image,...Object.values(item.groups).map(output=>output.image)])];
for(const name of studyImages){
  const file=path.resolve(root,'designrepair',name);
  if(!file.startsWith(path.join(root,'designrepair')+path.sep))throw new Error('Study image outside public directory');
  await readFile(file);
}
await readFile(path.join(root,'designrepair/study-report.html'));
const walkthrough=JSON.parse(await readFile(path.join(root,'goal-mode/walkthrough.json'),'utf8'));
const walkthroughCode=JSON.parse(await readFile(path.join(root,'goal-mode/walkthrough-code.json'),'utf8'));
if(walkthrough.steps.length!==5||walkthrough.api_calls!==0||!walkthrough.verification_accepted||walkthroughCode.source_commit!==walkthrough.source_commit||!/[a-f0-9]{64}/.test(walkthroughCode.source_sha256))throw new Error('Goal walkthrough code and recorded evidence must match');
const motion=JSON.parse(await readFile(path.join(root,'design-into-motion/replay.json'),'utf8'));
if(motion.schema_version!==1||motion.provenance!=='Simulated execution trace'||!motion.runs.length)throw Error('Design into Motion snapshot missing');
for(const run of motion.runs){const ids=new Set(run.events.map(e=>e.id));if(!run.simulated||!run.checks.length||!run.checks.every(check=>check.event_ids.every(id=>ids.has(id))))throw Error('Invalid workflow evidence references');}
console.log(`Pages output ready at ${base}: ${projectSlots.length} index slots, ${projects.length} readable projects, ${routeProjects.length} stable direct-entry routes; previews verified; no environment files, credential patterns or local absolute paths.`);
