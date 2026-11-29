// Import an already-exported schema-2 snapshot, without executing experiments.
import {readFile,writeFile,mkdir,copyFile,access,unlink} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {createHash} from 'node:crypto';
const source=path.resolve(process.argv[2]||'E:/book-2-song');
const exported=path.resolve(source,process.argv[3]||'artifacts/portfolio-live');
const destination=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../public/movie2song');
const hash=bytes=>createHash('sha256').update(bytes).digest('hex');
const snapshotFile=path.join(exported,'movie2song-preview.json');
let bytes;
try{bytes=await readFile(snapshotFile);}catch(e){if(e.code==='ENOENT'){console.error(`No exported snapshot at ${snapshotFile}. Keep the existing homepage data. Export from Movie2Song, then copy movie2song-preview.json, scene-resources.json and images/ into public/movie2song/.`);process.exit(1);}throw e;}
const snapshot=JSON.parse(bytes);
if(snapshot.schema_version!==2||snapshot.movie_id!=='sentimental-value-2025'||snapshot.scenes?.length!==2||snapshot.pair?.length!==2)throw new Error('Expected the two-scene A/B schema-2 export.');
const manifestBytes=await readFile(path.join(exported,'scene-resources.json'));
const resources=JSON.parse(manifestBytes);
// Validate every resource and hash before copying any files.
const assets=[];
for(const resource of resources){
  const file=path.resolve(exported,resource.path),target=path.resolve(destination,resource.path);
  if(!file.startsWith(exported+path.sep)||!target.startsWith(destination+path.sep))throw new Error('Resource path escapes preview directory.');
  const data=await readFile(file);if(resource.sha256&&hash(data)!==resource.sha256)throw new Error(`Resource hash mismatch: ${resource.path}`);
  assets.push({file,target,path:resource.path,sha256:hash(data)});
}
for(const s of snapshot.scenes)if(!assets.some(a=>a.path===s.image))throw new Error(`Missing scene image ${s.image}`);
let research=null;
if(snapshot.case_study){
  const stage=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'../artifacts/research-import');
  const python=process.env.MOVIE2SONG_PYTHON||path.join(source,'.venv',process.platform==='win32'?'Scripts/python.exe':'bin/python');
  const script=path.join(path.dirname(fileURLToPath(import.meta.url)),'export-movie2song-research.py');
  await access(python);
  // Aggregation is performed locally from source data, before publishing any copy.
  execFileSync(python,['-X','utf8',script,source,exported,stage],{stdio:['ignore','pipe','pipe']});
  research=await readFile(path.join(stage,'research-results.json'));
}
await mkdir(destination,{recursive:true});
for(const a of assets){await mkdir(path.dirname(a.target),{recursive:true});await copyFile(a.file,a.target);}
await writeFile(path.join(destination,'movie2song-preview.json'),bytes);
await writeFile(path.join(destination,'scene-resources.json'),manifestBytes);
if(research)await writeFile(path.join(destination,'research-results.json'),research);
else await unlink(path.join(destination,'research-results.json')).catch(e=>{if(e.code!=='ENOENT')throw e;});
await writeFile(path.join(destination,'import-info.json'),JSON.stringify({source_snapshot:snapshotFile,sha256:hash(bytes),schema_version:2,
  run_file:snapshot.provenance.run_file,run_sha256:snapshot.provenance.run_sha256,research_sha256:research?hash(research):null,
  assets:assets.map(({path,sha256})=>({path,sha256}))},null,2)+'\n');
console.log(`Imported schema 2 byte-for-byte from ${snapshotFile}; ${assets.length} verified scene resources. Existing supplied PNGs/covers preserved.`);
