import {useState} from 'react';
import {assetUrl,webUrl,type Scene,type Song,type Cover} from './movie2song-data';
export function SceneImage({scene,caption=false}:{scene:Scene;caption?:boolean}){
  const [failed,setFailed]=useState(false);
  return <figure className="scene-figure" data-image-usage="supplied-frame"><div className="scene-image-frame">{failed?<div className="scene-image-missing">Scene image unavailable.</div>:<img src={assetUrl(scene.illustration)} alt={`${scene.title} — supplied film frame for Sentimental Value`} width="720" height="405" onError={()=>setFailed(true)}/>}</div>{caption&&<figcaption>{scene.scene_image?.label||'Supplied scene image'}</figcaption>}</figure>;
}
export function SongCover({song,cover}:{song:Song;cover?:Cover}){
  const [failed,setFailed]=useState(false);
  return <span className="song-cover">{cover&&!failed?<img src={assetUrl(cover.image)} alt={`${song.title} — ${cover.release} cover`} width="36" height="36" onError={()=>setFailed(true)}/>:<svg className="cover-fallback" viewBox="0 0 36 36" width="36" height="36" role="img" aria-label="Cover unavailable — record icon"><rect x=".5" y=".5" width="35" height="35" fill="#efefe9" stroke="#171717"/><circle cx="18" cy="18" r="13" fill="#171717"/><circle cx="18" cy="18" r="9" fill="none" stroke="#8c8c85"/><circle cx="18" cy="18" r="5" fill="#efefe9"/><rect x="17" y="17" width="2" height="2" fill="#171717"/></svg>}</span>;
}
export function SceneCredits({scene}:{scene:Scene}){
  const image=scene.scene_image;
  return <details className="movie-source scene-credits"><summary>Scene credits</summary><p>{scene.verification_note}</p><ul>{scene.source_urls.filter(webUrl).map((url,i)=><li key={url}><a href={url} target="_blank" rel="noopener noreferrer">Scene source {i+1} ↗ · {new URL(url).hostname}</a></li>)}</ul>{image&&<><p><strong>Image source:</strong> {image.source}</p><p><strong>Verification:</strong> {image.verification_status}</p>{image.source_url&&webUrl(image.source_url)&&<a href={image.source_url} target="_blank" rel="noopener noreferrer">Verification reference ↗</a>}</>}<p><strong>Usage record:</strong> {scene.image_usage_note}</p></details>;
}
