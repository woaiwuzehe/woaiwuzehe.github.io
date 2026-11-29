// Read-only import from Movie2Song. No API calls, source writes, or credentials.
import { readFile, writeFile, mkdir, copyFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { createHash } from 'node:crypto';

const source = path.resolve(process.argv[2] || 'E:/book-2-song');
const runPath = process.argv[3] || 'artifacts/modern/run.json';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(root, 'public/movie2song');
const movieId = 'sentimental-value-2025';
const modes = ['Story Themes', 'Song Mood'];
const method = 'Rewrite+Rerank';
const hash = text => createHash('sha256').update(text).digest('hex');
const json = async file => JSON.parse(await readFile(path.join(source, file), 'utf8'));
async function optional(file) { try { return await json(file); } catch (e) { if (e.code === 'ENOENT') return null; throw e; } }
const rawScenes = await readFile(path.join(source, 'data/modern/scenes.jsonl'), 'utf8');
const sceneData = rawScenes.trim().split(/\r?\n/).map(line => JSON.parse(line)).filter(s => s.movie_id === movieId);
if (sceneData.length !== 2) throw new Error('Expected the two Sentimental Value scenes.');
const run = await optional(runPath);
const runRaw = run ? await readFile(path.join(source, runPath), 'utf8') : null;
const manifests = await optional('data/modern/images_manifest.json');
const report = await optional(path.join(path.dirname(runPath), 'report.json'));
async function localJson(file) { try{return JSON.parse(await readFile(path.join(out,file),'utf8'));}catch(e){if(e.code==='ENOENT')return {};throw e;} }
const sceneMedia = await localJson('scene-media.json');
const covers = await localJson('covers-manifest.json');
const curatedExample = await localJson('curated-example.json');
const pairResults = await localJson('pair-results.json');
// Reproduce only the source's documented lexical evidence audit; never re-rank.
const stop = new Set('a an the and or of to in is it with for that his her he she they their as on by from has have be being at them what this'.split(' '));
const tokens = text => new Set((text.toLowerCase().match(/[a-z]+/g)||[]).filter(t=>!stop.has(t)));
// A saved run's text is authoritative for its rankings; refuse stale scene evidence.
for (const s of sceneData) {
  const snapshot = run?.scenes?.find(x => x.scene_id === s.scene_id);
  if (snapshot && (snapshot.scene_description !== s.scene_description || snapshot.scene_title !== s.scene_title))
    throw new Error(`Scene changed since run: ${s.scene_id}. Re-run Movie2Song or export without that run.`);
}
await mkdir(path.join(out, 'images'), { recursive: true });
const scenes = [];
for (const s of sceneData) {
  const image = manifests?.find(x => x.scene_id === s.scene_id && x.kind === 'original_scene_illustration');
  if (!image?.display_allowed) throw new Error(`No approved original illustration: ${s.scene_id}`);
  const imageSource = path.resolve(source, image.local_path);
  if (!imageSource.startsWith(source + path.sep)) throw new Error('Image path escapes source repository.');
  const filename = `${s.scene_id}${path.extname(imageSource)}`;
  await copyFile(imageSource, path.join(out, 'images', filename));
  const rankings = {};
  for (const mode of modes) {
    // Matches the source application's fixed-pool comparison, not a mixture of methods.
    const record = (run?.fixed || []).find(r => r.scene_id === s.scene_id && r.mode === mode && r.method === method);
    if (!record) { rankings[mode] = null; continue; }
    const candidates = record.candidates;
    const offline = record.config.backend?.toLowerCase().includes('offline');
    const field = record.config.representation_field;
    const shared = id => {const song=run.songs.find(x=>x.song_id===id);const terms=tokens(song[field] || '');return [...tokens(s.scene_description)].filter(t=>terms.has(t)).sort();};
    const scores = Object.fromEntries(candidates.map(id=>[id,shared(id).length]));
    if (new Set(record.ranking).size !== record.ranking.length || record.ranking.length !== candidates.length || candidates.some(id => !record.ranking.includes(id)))
      throw new Error(`Incomplete ranking: ${s.scene_id} / ${mode}`);
    const songs = record.ranking.map((id, index) => {
      const song = run.songs.find(x => x.song_id === id);
      if (!song) throw new Error(`Missing song metadata: ${id}`);
      return { rank: index + 1, song_id: id, title: song.title, artist: song.artist,
        description: song[record.config.representation_field] || '',
        reason: record.reasons.find(x => x.song_id === id)?.reason || null,
        ...(offline && record.config.representation === 'song_descriptions' ? {
          shared_terms: shared(id), lexical_score: scores[id],
          tied: candidates.filter(other=>scores[other]===scores[id]).length>1,
          evidence_strength: 'weak',
        } : { tied: null, evidence_strength: 'unassessed' }) };
    });
    rankings[mode] = { candidate_ids: candidates, songs, source: {
      run_file: runPath.replaceAll('\\', '/'), run_sha256: hash(runRaw), scope: 'fixed', method,
      backend: record.config.backend, model: record.config.model, embedding_model: record.config.embedding_model,
      representation: record.config.representation, representation_field: record.config.representation_field,
      representation_hash: record.config.representation_hash, corpus_hash: record.config.corpus_hash,
      snapshot_hash: record.config.snapshot_hash,
      status: record.config.backend?.toLowerCase().includes('offline') ? 'offline' : 'live',
    } };
  }
  const supplied = sceneMedia[s.scene_id];
  if (supplied) await readFile(path.join(out,supplied.path));
  scenes.push({ scene_id: s.scene_id, title: s.scene_title, description: s.scene_description,
    source_urls: s.source_urls, verification_status: s.verification_status, verification_note: s.verification_note,
    illustration: supplied?.path || `images/${filename}`,
    image_attribution: supplied ? 'User-supplied film frame' : image.attribution,
    image_usage_note: supplied?.usage_status || image.usage_note,
    image_source_url: supplied?.source_url || null, scene_image: supplied || null,
    storyboard_caption: s.scene_description.split('. ')[0] + '.', rankings });
}
const movie = (run?.manifests?.movies || []).find(x => x.movie_id === movieId);
const payload = { schema_version: 1, movie_id: movieId, movie_title: sceneData[0].movie_title,
  movie_overview: sceneData[0].movie_overview, source_url: movie?.source_url || sceneData[0].source_urls[0],
  modes, provenance: { scene_file: 'data/modern/scenes.jsonl', scene_sha256: hash(rawScenes),
    run_file: run ? runPath.replaceAll('\\', '/') : null, run_sha256: run ? hash(runRaw) : null,
    method, scope: 'fixed', seed: run?.seed ?? null },
  covers, curated_example: curatedExample, pair_results: Array.isArray(pairResults) ? pairResults : [],
  evaluation: { status: report?.status || 'Evaluation in progress',
    scene_count: run?.scenes?.length ?? null, song_count: run?.songs?.length ?? null,
    pair_count: run?.scenes && run?.songs ? run.scenes.length*run.songs.length : null,
    annotation_pairs_complete: report?.annotation_pairs_complete ?? null,
    source_file: report ? path.join(path.dirname(runPath),'report.json').replaceAll('\\','/') : null,
    note: 'Human relevance judgments are not complete. Offline rankings are interface previews, not evidence of recommendation quality.' },
  scenes };
await writeFile(path.join(out, 'movie2song-preview.json'), JSON.stringify(payload, null, 2) + '\n', 'utf8');
console.log(`Exported ${scenes.length} scenes, ${scenes.reduce((n,s)=>n+Object.values(s.rankings).filter(Boolean).length,0)} full rankings, and 2 original illustrations to public/movie2song.`);
