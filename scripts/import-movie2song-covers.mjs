// Opt-in catalog import. Preview rendering never contacts Apple.
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'public/movie2song');
const preview = JSON.parse(await readFile(path.join(root, 'movie2song-preview.json'), 'utf8'));
const songs = new Map(preview.scenes.flatMap(s => Object.values(s.rankings).filter(Boolean).flatMap(r => r.songs)).map(s => [s.song_id,s]));
const normalize = s => s.normalize('NFKD').replace(/[^\p{L}\p{N}]/gu,'').toLowerCase();
const covers = {};
async function request(url) {
  let failure;
  for(let i=0;i<3;i++) { try { const response=await fetch(url,{signal:AbortSignal.timeout(12000)}); if(!response.ok)throw new Error(`HTTP ${response.status}`);return response; } catch(e){failure=e;} }
  throw failure;
}
await mkdir(path.join(root, 'covers'), { recursive:true });
for (const song of songs.values()) {
  try {
  const api = new URL('https://itunes.apple.com/search');
  api.search = new URLSearchParams({ term:`${song.artist} ${song.title}`, entity:'song', limit:'20',country: song.song_id.startsWith('fujii') ? 'jp':'us' });
  const response = await request(api);
  if (!response.ok) throw new Error(`Catalog ${response.status}`);
  const data = await response.json();
  const match = data.results.find(r => normalize(r.trackName || '') === normalize(song.title)
    && (normalize(r.artistName || '') === normalize(song.artist) || (song.song_id.startsWith('fujii') && r.artistName === '藤井 風')));
  if (!match) { console.log(`No exact release match: ${song.song_id}; use record icon.`); continue; }
  const image = await request(match.artworkUrl100);
  if (!image.ok || !image.headers.get('content-type')?.startsWith('image/')) throw new Error('Cover download failed');
  await writeFile(path.join(root,'covers',`${song.song_id}.jpg`), Buffer.from(await image.arrayBuffer()));
  covers[song.song_id] = { image:`covers/${song.song_id}.jpg`, title:match.trackName, artist:match.artistName,
    release:match.collectionName, release_date:match.releaseDate, track_id:match.trackId,
    source_url:match.trackViewUrl, image_source_url:match.artworkUrl100, catalog_url:api.href,
    credit:'Apple music catalog artwork; copyright belongs to the respective rights holders.',
    version_note:'Display release matched by exact song title and artist. The experiment catalog does not specify a recording or release ID.' };
  console.log(`${song.song_id}: ${match.trackName} / ${match.collectionName}`);
  } catch(e) { console.log(`Cover unavailable for ${song.song_id}: ${e.message}; use record icon.`); }
}
await writeFile(path.join(root,'covers-manifest.json'),JSON.stringify(covers,null,2)+'\n');
console.log(`Saved ${Object.keys(covers).length} covers with release provenance.`);
