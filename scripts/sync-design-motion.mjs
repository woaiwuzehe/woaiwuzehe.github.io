import {spawnSync} from 'node:child_process';
import {readFile,mkdir,writeFile,rename,mkdtemp,rm} from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {fileURLToPath} from 'node:url';
const args=process.argv.slice(2),option=(name,fallback)=>{const i=args.indexOf(name);return i>=0?args[i+1]:fallback;};
const research=path.resolve(option('--research','D:/robotics')),python=option('--python','python');
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const temporary=await mkdtemp(path.join(os.tmpdir(),'motion-export-'));
const exported=path.join(temporary,'replay.json');
try{
 const run=spawnSync(python,['-B','-m','motion_validation','--input','examples/runs.json','--output',exported],{cwd:research,encoding:'utf8'});
 if(run.error||run.status!==0)throw new Error(run.stderr||run.error?.message||'Research export failed');
 const bytes=await readFile(exported),snapshot=JSON.parse(bytes.toString('utf8'));
 if(snapshot.schema_version!==1||snapshot.provenance!=='Simulated execution trace'||!snapshot.runs.length)throw Error('Invalid snapshot');
 const ids=new Set();
 for(const item of snapshot.runs){
  if(ids.has(item.id)||!item.simulated||!['soft-jiggly-breathing','whale-chair'].includes(item.case_id)||!['pass','fail','inconclusive'].includes(item.verdict)||!item.checks.length)throw Error('Invalid run');
  ids.add(item.id);const events=new Set(item.events.map(e=>e.id));
  for(const check of item.checks)if(!check.event_ids.every(id=>events.has(id)))throw Error('Unknown evidence ID');
 }
 const text=bytes.toString('utf8');if(/\b[A-Z]:[\\/]|\bsk-[\w-]{20,}/i.test(text))throw Error('Snapshot contains non-public data');
 const destination=path.join(root,'public/design-into-motion');await mkdir(destination,{recursive:true});
 const staging=path.join(destination,'replay.json.tmp');await writeFile(staging,bytes);await rename(staging,path.join(destination,'replay.json'));
 console.log(`Synced ${snapshot.runs.length} simulated runs; input SHA-256 ${snapshot.input_sha256}.`);
}finally{if(path.dirname(temporary)!==path.resolve(os.tmpdir())||!path.basename(temporary).startsWith('motion-export-'))throw Error('Unexpected temporary directory');await rm(temporary,{recursive:true,force:true});}
