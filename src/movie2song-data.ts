import { movie2songConfig } from './movie2song-config';
import { siteUrl } from './site-paths';
export const matchingModes = ['Story Themes','Song Mood'] as const;
export type Mode = typeof matchingModes[number];
export interface Song { song_id:string; title:string; artist:string; rank?:number; description?:string; reason?:string|null; lexical_score?:number; tied?:boolean|null; shared_terms?:string[];listen_url?:string;version?:string;recording_id?:string }
export interface Ranking { candidate_ids:string[]; songs:Song[]; source:{status:'offline'|'live';run_file:string;run_sha256:string;scope:string;method:string;backend:string;model:string;embedding_model:string;representation_field:string} }
export interface Frame {path:string;label:string;verification_status:string;source:string;source_url:string|null;usage_status:string}
export interface Scene {scene_id:string;title:string;description:string;illustration:string;source_urls:string[];verification_note:string;image_attribution:string;image_usage_note:string;scene_image?:Frame|null;rankings:Record<Mode,Ranking|null>}
export interface Cover {image:string;release:string;source_url:string;track_id:number;credit:string;version_note:string;title?:string;artist?:string}
export interface Example {id:string;scene_id:string;label:string;source:string;songs:Song[];afterword:string}
export type Choice = string;
export interface PairResult {scene_id:string;song_ids:string[];mode:Mode;choice:Choice;reason:string;details?:Record<string,unknown>;source:{status:'live'|'offline';run_file:string;model:string;input_basis:string;method?:string;basis?:string;run_sha256?:string;completed_at?:string;response_id?:string}}
export interface ResearchCount {dimension:'story'|'feeling';total:number;votes:Record<string,number>;valid_answers:number;agreement:{matching:number|null;denominator:number;model_choice:string|null}}
export interface ResearchScene {scene_id:string;counts:ResearchCount[];transitions:{story:string;feeling:string;count:number}[]|null;joint_agreement:{matching:number;denominator:number}|null}
export interface ResearchResults {schema_version:number;participants:number;total_judgments:number;valid_answers:number;explicit_song_answers:number;fixed_human_mapping:{A:string;B:string};scenes:ResearchScene[];analysis:{label:string;rule:string;paired_scope:string};consensus:{eligible:number;total:number;value:number|null;status:string};limitations:string[];recording_comparability:string;provenance:{report_file:string;report_sha256:string;predictions_hash:string;export_snapshot_sha256:string;pairing_available:boolean;mapping_verified:boolean}}
export interface CaseStudy {annotators:number;valid_judgments:number;total_judgments:number;eligible:number;total_cases:number;metric_status:string;recording_comparability:string;limitations:string[];counts:{scene_id:string;dimension:string;kaerou:number;as_it_was:number;equally_fitting:number;missing:number;consensus_status:string}[]}
export interface Preview {research?:ResearchResults;case_study?:CaseStudy;schema_version:number;movie_id:string;movie_title:string;scenes:Scene[];covers?:Record<string,Cover>;curated_example:Example;pair_results?:PairResult[];default_method?:string;interaction_id?:string;evaluation?:{scene_count:number|null;song_count:number|null;pair_count:number|null;annotation_pairs_complete:number|null;source_file:string|null;formal_question_count?:number;manifest_sha256?:string;status?:string}}
export const webUrl=(value:string)=>{try{return ['https:','http:'].includes(new URL(value).protocol);}catch{return false;}};
export function assetUrl(relative:string){const base=new URL(siteUrl(movie2songConfig.previewUrl),location.origin),url=new URL(relative,base);if(url.origin!==base.origin||!url.pathname.startsWith(new URL('.',base).pathname))throw new Error('Invalid asset path');return url.href;}
interface RawResult {scene_id:string;song_ids:string[];dimension:string;choice:string|null;reason:string;method?:string;input_materials?:Record<string,unknown>;details?:Record<string,unknown>;source:{status:string;run_file:string;run_sha256:string;basis:string;method:string;config?:{model?:string};model?:string;completed_at?:string;response_id?:string}}
interface RawRanking {mode:Mode;method:string;candidates:string[];ranking:string[];reasons:{song_id:string;reason:string}[];config:Ranking['source']}
interface RawV2 {case_study?:CaseStudy;schema_version:2;movie_id:string;movie_title:string;label:string;pair:Song[];interaction_id:string;default_method:string;scenes:(Omit<Scene,'illustration'|'rankings'>&{image:string;comparisons?:Record<string,Record<string,RawResult|null>>;full_rankings?:RawRanking[]})[];evaluation:{formal_scene_count:number;formal_song_count:number;formal_question_count:number;manifest_sha256:string;status:string};provenance:{run_file:string;run_sha256:string}}
type LocalMedia={covers?:Record<string,Cover>;frames?:Record<string,Frame>;research?:unknown};
function normalizeV2(raw:RawV2,media:LocalMedia):Preview{
  if(!Array.isArray(raw.pair)||!Array.isArray(raw.scenes)||!raw.default_method)throw new Error('Incomplete schema-2 export');
  const pair_results:PairResult[]=[];
  const covers=media.covers||{};
  const scenes=raw.scenes.map(s=>{
    for(const [method,dimensions] of Object.entries(s.comparisons||{}))for(const [dimension,r] of Object.entries(dimensions||{})){
      if(!r||!r.choice||!['story','feeling'].includes(dimension)||r.scene_id!==s.scene_id||r.dimension!==dimension||!['offline','live'].includes(r.source?.status)||(r.source.method||r.method)!==method||!Array.isArray(r.song_ids))continue;
      pair_results.push({scene_id:r.scene_id,song_ids:r.song_ids,mode:dimension==='story'?'Story Themes':'Song Mood',choice:r.choice==='equally_fitting'?'equal':r.choice,reason:r.reason,details:{...r.details,audit:r.source,input_materials:r.input_materials},
        source:{status:r.source.status as 'live'|'offline',run_file:r.source.run_file||String(r.details?.request_file||''),run_sha256:r.source.run_sha256,method,basis:r.source.basis,model:r.source.model||r.source.config?.model||'',completed_at:r.source.completed_at,response_id:r.source.response_id,input_basis:'Written theme / mood descriptions; no audio input.'}});
    }
    const rankings={} as Scene['rankings'];
    for(const mode of matchingModes){const record=s.full_rankings?.find(r=>r.method===raw.default_method&&r.mode===mode)||s.full_rankings?.find(r=>r.method==='Rewrite+Rerank'&&r.mode===mode);
      rankings[mode]=record?{candidate_ids:record.candidates,songs:record.ranking.map((id,i)=>{const song=raw.pair.find(song=>song.song_id===id),cover=covers[id];return {song_id:id,title:song?.title||cover?.title||id,artist:song?.artist||cover?.artist||'Artist not provided',rank:i+1,reason:record.reasons?.find(r=>r.song_id===id)?.reason||null};}),source:{...record.config,status:record.config.backend?.startsWith('offline')?'offline':'live',run_file:raw.provenance.run_file,run_sha256:raw.provenance.run_sha256,method:record.method,scope:'fixed / supplemental context; not the direct judgment source'}}:null;
    }
    const frame=media.frames?.[s.scene_id];
    return {...s,illustration:frame?.path||s.image,scene_image:frame||null,image_attribution:frame?'User-supplied film frame':'Movie2Song original illustration',image_usage_note:frame?.usage_status||'Original illustration; not a film still.',rankings};
  });
  const candidate=media.research as ResearchResults|undefined;
  const validResearch=candidate?.schema_version===1&&Array.isArray(candidate.scenes)&&candidate.provenance?.predictions_hash===(raw.case_study as unknown as {predictions_hash?:string})?.predictions_hash
    &&candidate.scenes.every(s=>Array.isArray(s.counts)&&s.counts.length===2&&s.counts.every(c=>c.votes&&Object.values(c.votes).every(n=>Number.isInteger(n)&&n>=0)&&Object.values(c.votes).reduce((a,b)=>a+b,0)===c.total));
  const research=validResearch?candidate:undefined;
  return {schema_version:2,research,case_study:raw.case_study,movie_id:raw.movie_id,movie_title:raw.movie_title,interaction_id:raw.interaction_id,default_method:raw.default_method,scenes,covers,pair_results,
    curated_example:{id:raw.interaction_id,scene_id:scenes[0]?.scene_id,label:raw.label,source:'Source-repository curated pair; separate from the 16 locked formal questions.',songs:raw.pair,afterword:'The pair is curated to invite separate story and feeling judgments; it is not an answer key.'},
    evaluation:{scene_count:raw.evaluation?.formal_scene_count??null,song_count:raw.evaluation?.formal_song_count??null,formal_question_count:raw.evaluation?.formal_question_count,pair_count:raw.evaluation?.formal_scene_count*raw.evaluation?.formal_song_count||null,annotation_pairs_complete:null,source_file:'data/ab/pairs_manifest.json',manifest_sha256:raw.evaluation?.manifest_sha256,status:raw.evaluation?.status}};
}
export function validatePreview(value:unknown,media:LocalMedia={}):Preview{
  const p=(value as {schema_version:number})?.schema_version===2?normalizeV2(value as RawV2,media):value as Preview,e=p?.curated_example;
  if(![1,2].includes(p?.schema_version)||p.movie_id!=='sentimental-value-2025'||!Array.isArray(p.scenes)||p.scenes.length!==2||!e?.id||!Array.isArray(e.songs)||e.songs.length!==2||new Set(e.songs.map(s=>s.song_id)).size!==2)throw new Error('Incomplete preview');
  for(const s of p.scenes){if(![s.scene_id,s.title,s.description,s.illustration].every(v=>typeof v==='string'&&v.length>0)||!Array.isArray(s.source_urls))throw new Error('Incomplete scene');assetUrl(s.illustration);}
  if(!p.scenes.some(s=>s.scene_id===e.scene_id)||!e.songs.every(s=>s.song_id&&s.title&&s.artist))throw new Error('Incomplete curated example');
  return p;
}
export function comparisonFor(p:Preview,s:Scene,mode:Mode){
  const ids=p.curated_example.songs.map(song=>song.song_id);
  const saved=Array.isArray(p.pair_results)?p.pair_results.find(r=>r.scene_id===s.scene_id&&r.mode===mode&&(!p.default_method||r.source.method===p.default_method)&&Array.isArray(r.song_ids)&&r.song_ids.length===2&&ids.every(id=>r.song_ids.includes(id))&&(['equal','unable_to_judge'].includes(r.choice)||ids.includes(r.choice))&&typeof r.reason==='string'&&!!r.reason&&!!r.source?.run_file&&['live','offline'].includes(r.source.status)):null;
  if(saved)return {choice:saved.choice,reason:saved.reason,status:saved.source.status,model:saved.source.model,completedAt:saved.source.completed_at,runId:saved.source.response_id,source:saved.source.run_file,basis:saved.source.input_basis,details:saved.details,derivation:saved.source.basis};
  if(p.schema_version===2)return null;
  const r=s.rankings?.[mode];if(!r||r.source.status!=='offline')return null;
  const songs=ids.map(id=>r.songs.find(song=>song.song_id===id));
  if(!songs.every(song=>typeof song?.lexical_score==='number'))return null;
  const a=songs[0]!,b=songs[1]!,scoreA=a.lexical_score!,scoreB=b.lexical_score!;
  return {choice:scoreA===scoreB?'equal':scoreA>scoreB?a.song_id:b.song_id,status:'offline' as const,
    reason:scoreA===scoreB?`Both songs have lexical score ${scoreA}. The saved baseline has no preference; a tie does not establish equal semantic fit.`:`Saved lexical overlap scores: ${a.title} ${scoreA}, ${b.title} ${scoreB}. This is a lexical comparison, not an LLM judgment.`,
    model:r.source.model,completedAt:undefined,runId:undefined,source:r.source.run_file,basis:'Written song descriptions; no audio input.',details:undefined,derivation:'legacy lexical-score audit'};
}
