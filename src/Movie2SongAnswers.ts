import {useEffect,useState} from 'react';
import type {Choice,Preview} from './movie2song-data';
export interface SceneAnswer {story:Choice|null;feeling:Choice|null;stage:0|1|2}
export interface AnswerState {example:string;order:string[];scenes:Record<string,SceneAnswer>}
export const emptyAnswer=():SceneAnswer=>({story:null,feeling:null,stage:0});
const storageKey='movie2song-two-scenes-v2';
function fresh(p:Preview):AnswerState{
  const order=p.curated_example.songs.map(s=>s.song_id);
  if(crypto.getRandomValues(new Uint32Array(1))[0]%2)order.reverse();
  return {example:p.curated_example.id,order,scenes:Object.fromEntries(p.scenes.map(s=>[s.scene_id,emptyAnswer()]))};
}
function initial(p:Preview){
  try{
    const saved=JSON.parse(sessionStorage.getItem(storageKey)||'null') as AnswerState,ids=p.curated_example.songs.map(s=>s.song_id);
    if(saved?.example===p.curated_example.id&&saved.order?.length===2&&new Set(saved.order).size===2&&ids.every(id=>saved.order.includes(id))&&p.scenes.every(scene=>{
      const a=saved.scenes?.[scene.scene_id];return a&&[0,1,2].includes(a.stage)&&[a.story,a.feeling].every(v=>v===null||v==='equal'||ids.includes(v))&&(a.stage<1||a.story)&&(a.stage<2||a.feeling);
    }))return saved;
  }catch{/* Disabled or stale storage must not block the interaction. */}
  return fresh(p);
}
export function usePairAnswers(preview:Preview){
  const [state,setState]=useState(()=>initial(preview));
  useEffect(()=>{try{sessionStorage.setItem(storageKey,JSON.stringify(state));}catch{/* Keep working in memory. */}},[state]);
  const update=(sceneId:string,change:Partial<SceneAnswer>)=>setState(s=>({...s,scenes:{...s.scenes,[sceneId]:{...s.scenes[sceneId],...change}}}));
  return {state,update};
}
