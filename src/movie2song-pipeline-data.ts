export const pipelineModes=['Story Themes','Song Mood'] as const;
export const pipelineSteps=['scene','rewrite','retrieve','rerank'] as const;
export type PipelineMode=typeof pipelineModes[number];
export interface PipelineStage{status:'success'|'failed'|'not_run';execution:'live'|'offline'|'none';method:string|null;model?:string;requested_model?:string;score_definition?:string|null;tie_break?:string|null;response_id?:string;input_hash?:string;source_file?:string;cached?:boolean;completed_at?:string;error?:{type:string;code:string|null;message:string;http_status?:number}}
export interface PipelineSong{song_id:string;title:string;artist:string;theme_description:string;mood_description:string;description_source:string;source_urls:string[]}
export interface RetrievedSong{song_id:string;rank:number;score:number;tied:boolean;title?:string;artist?:string}
export interface RerankedSong{song_id:string;rank:number;score:number|null;reason:string|null;tied:boolean}
export interface PipelineCase{scene_id:string;mode:PipelineMode;input_hash:string;status:'success'|'failed'|'not_run';original_scene:string;query:string|null;rewrite:{search_query:string;facets:string[];scene_evidence:string[]}|null;retrieve_k:number;rerank_count:number;final_k:number;representation_field:string;retrieved:RetrievedSong[];reranked:RerankedSong[];top3:RerankedSong[];stages:Record<typeof pipelineSteps[number],PipelineStage>}
export interface PipelineSnapshot{schema_version:1;run_id:string;input_hash:string;started_at:string;completed_at:string|null;status:'success'|'failed'|'running';movie_id:string;execution:'live'|'offline';audio_used:false;catalog:{size:number;version:string;source_file:string;manifest_file:string;description_note:string;songs:PipelineSong[]};scenes:{scene_id:string;scene_title:string;scene_description:string;source_urls:string[]}[];cases:PipelineCase[];public_resources?:{covers:Record<string,{path:string;source_url:string|null;credit:string;release:string}|null>;scenes:Record<string,{path:string;source_url:string|null;source:string;verification_status:string;usage_status:string}|null>;cover_manifest:string|null;scene_manifest:string|null};provenance:{engine:string;runner:string;source_repository:string;stage_order:string[];source_run_file?:string;source_run_sha256?:string;human_answers_used:false}}
export function validatePipeline(value:unknown):PipelineSnapshot{
  const p=value as PipelineSnapshot;
  if(!p||p.schema_version!==1||p.movie_id!=='sentimental-value-2025'||!['live','offline'].includes(p.execution)||!['success','failed','running'].includes(p.status)||p.audio_used!==false||p.provenance?.human_answers_used!==false)throw Error('Unsupported saved pipeline');
  if(!Array.isArray(p.scenes)||p.scenes.length!==2||new Set(p.scenes.map(s=>s.scene_id)).size!==2||!Array.isArray(p.cases)||p.cases.length!==4)throw Error('Expected two scenes × two modes');
  const songs=p.catalog?.songs;if(!Array.isArray(songs)||songs.length!==p.catalog.size||new Set(songs.map(s=>s.song_id)).size!==songs.length)throw Error('Catalog count mismatch');
  const ids=new Set(songs.map(s=>s.song_id)),pairs=new Set<string>();
  if(p.public_resources)for(const collection of [p.public_resources.covers,p.public_resources.scenes])for(const item of Object.values(collection)){if(item&&(typeof item.path!=='string'||item.path.startsWith('/')||/[\\:]/.test(item.path)||item.path.split('/').includes('..')))throw Error('Unsafe public resource path');}
  for(const row of p.cases){
    const pair=row.scene_id+'|'+row.mode;if(pairs.has(pair)||!pipelineModes.includes(row.mode)||!p.scenes.some(s=>s.scene_id===row.scene_id))throw Error('Case binding mismatch');pairs.add(pair);
    if(Object.keys(row.stages).join(',')!==pipelineSteps.join(','))throw Error('Stage order mismatch');
    if(!['success','failed','not_run'].includes(row.status))throw Error('Invalid case status');
    for(const stage of Object.values(row.stages))if(!['success','failed','not_run'].includes(stage.status)||!['live','offline','none'].includes(stage.execution))throw Error('Invalid stage state');
    for(const list of [row.retrieved,row.reranked])if(!Array.isArray(list)||new Set(list.map(r=>r.song_id)).size!==list.length||list.some((r,i)=>r.rank!==i+1||!ids.has(r.song_id)))throw Error('Invalid candidate ranks/IDs');
    if(row.retrieved.some(r=>!Number.isFinite(r.score))||row.reranked.some(r=>!row.retrieved.some(s=>s.song_id===r.song_id)||r.score!==null&&!Number.isFinite(r.score)))throw Error('Invalid score or rerank candidate');
    if(row.stages.retrieve.status==='success'&&row.retrieved.length!==row.retrieve_k)throw Error('Retrieval count mismatch');
    if(row.stages.rerank.status==='success'&&(row.reranked.length!==row.retrieved.length||row.rerank_count!==row.reranked.length))throw Error('Rerank count mismatch');
    if(row.status==='success'&&(pipelineSteps.some(stage=>row.stages[stage].status!=='success')||row.final_k!==3||row.top3.length!==3||row.top3.some((r,i)=>r.song_id!==row.reranked[i]?.song_id||r.rank!==i+1||r.score!==row.reranked[i]?.score)))throw Error('Top 3 mismatch');
  }
  return p;
}
