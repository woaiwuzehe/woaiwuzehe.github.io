// Export, validate and atomically replace one whitelisted public JSON file.
import {execFileSync} from 'node:child_process';
import {readFile,writeFile,mkdir,rename,unlink} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
const args=process.argv.slice(2),option=(name,fallback)=>{const i=args.indexOf(name);return i<0?fallback:args[i+1];};
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const source=path.resolve(option('--source',process.env.MOVIE2SONG_REPO||'E:/book-2-song'));
const run=option('--run','artifacts/pipeline/live-v2/run.json');
const exported=path.resolve(source,option('--export-dir','artifacts/portfolio-pipeline'));
const destination=path.resolve(option('--destination',path.join(root,'public/movie2song')));
const python=process.env.MOVIE2SONG_PYTHON||path.join(source,'.venv',process.platform==='win32'?'Scripts/python.exe':'bin/python');
if(!args.includes('--from-export'))execFileSync(python,['-B','-X','utf8','-m','movie2song.cli','export-pipeline','--run',run,'--out',exported,'--public-resources',path.join(root,'public/movie2song')],{cwd:source,stdio:['ignore','pipe','pipe'],env:{...process.env,PYTHONDONTWRITEBYTECODE:'1'}});
const bytes=await readFile(path.join(exported,'movie2song-pipeline.json')),text=bytes.toString('utf8'),value=JSON.parse(text);
// Reuse the exact browser contract without bundling a second validation policy.
const {transform}=await import('esbuild');
const ts=await readFile(path.join(root,'src/movie2song-pipeline-data.ts'),'utf8');
const js=await transform(ts,{loader:'ts',format:'esm'});
const {validatePipeline}=await import('data:text/javascript;base64,'+Buffer.from(js.code).toString('base64'));
validatePipeline(value);
if(value.status!=='success'||value.cases.some(r=>r.status!=='success'))throw Error('Incomplete export; previous homepage snapshot preserved.');
if(/\b[A-Za-z]:[\\/]|\bsk-(?:proj-)?[a-zA-Z0-9_-]{20,}|participant-[a-f0-9]{10}|"(?:annotator|participant_id|raw_choice)"\s*:/.test(text))throw Error('Private or machine-specific material detected; previous snapshot preserved.');
await mkdir(destination,{recursive:true});
const target=path.join(destination,'movie2song-pipeline.json'),temporary=target+'.tmp';
try{
  await writeFile(temporary,bytes);
  try{await rename(temporary,target);}catch(error){
    if(process.platform!=='win32'||!['EPERM','EACCES','EEXIST'].includes(error.code))throw error;
    const backup=target+'.previous-'+process.pid;
    execFileSync('powershell.exe',['-NoProfile','-NonInteractive','-Command',"$ErrorActionPreference='Stop'; [System.IO.File]::Replace($env:M2S_REPLACE_TEMP,$env:M2S_REPLACE_TARGET,$env:M2S_REPLACE_BACKUP)"],{stdio:['ignore','pipe','pipe'],env:{...process.env,M2S_REPLACE_TEMP:temporary,M2S_REPLACE_TARGET:target,M2S_REPLACE_BACKUP:backup}});
    await unlink(backup);
  }
}catch(error){await unlink(temporary).catch(()=>{});throw error;}
console.log(`Synced ${value.run_id}: ${value.cases.length} cases, ${value.catalog.size} catalog songs, ${value.execution}; only movie2song-pipeline.json copied.`);
