import {test,expect} from '@playwright/test';
import {readFile,writeFile,mkdir,mkdtemp,readdir} from 'node:fs/promises';
import {execFileSync} from 'node:child_process';
import path from 'node:path';
const snapshot=async()=>JSON.parse(await readFile('public/movie2song/movie2song-pipeline.json','utf8'));
test('four real traces, stage switching, rank mapping, screenshots and separate human answers',async({page},info)=>{
  const data=await snapshot(),requests:string[]=[];page.on('request',r=>requests.push(r.url()));
  await page.setViewportSize({width:info.project.name==='desktop'?1440:375,height:900});await page.goto('/projects/project-04');
  const section=page.locator('.movie-pipeline');await expect(section.locator('.pipeline-top-three>li')).toHaveCount(3);await expect(section.locator('.pipeline-explore')).not.toHaveAttribute('open');
  await section.screenshot({path:`artifacts/movie2song-pipeline-${info.project.name}-default.png`});
  await section.locator('.pipeline-explore>summary').click();
  for(const row of data.cases){
    const scene=data.scenes.find((s:any)=>s.scene_id===row.scene_id);
    await page.getByRole('group',{name:'Recommendation scene'}).getByRole('button',{name:`Recommend for ${scene.scene_title}`,exact:true}).click();
    await page.getByRole('group',{name:'Recommendation mode'}).getByRole('button',{name:row.mode==='Story Themes'?'Story':'Feeling',exact:true}).click();
    await expect(section.locator('.pipeline-status').first()).toContainText('Saved live pipeline');await expect(section.locator('.pipeline-status').first()).toContainText('8-song');
    expect(await section.locator('[data-top-song]').evaluateAll(es=>es.map(e=>e.getAttribute('data-top-song')))).toEqual(row.top3.map((s:any)=>s.song_id));
    const nav=page.getByRole('navigation',{name:'Recommendation steps'});
    await nav.getByRole('button',{name:'01 Scene',exact:true}).click();await expect(section.locator('.pipeline-step-panel')).toContainText(row.original_scene);
    await nav.getByRole('button',{name:'02 Rewrite',exact:true}).click();await expect(section.locator('blockquote')).toHaveText(row.rewrite.search_query);await expect(section.locator('.pipeline-step-panel')).toContainText('not hidden model reasoning');
    await nav.getByRole('button',{name:'03 Retrieve',exact:true}).click();await expect(section.locator('table tbody tr')).toHaveCount(row.retrieved.length);await expect(section.locator('.pipeline-step-panel')).toContainText(row.representation_field);await expect(section.locator('.pipeline-step-panel')).toContainText('not probabilities');
    await nav.getByRole('button',{name:'04 Rerank',exact:true}).click();await expect(section.locator('[data-rank-link]')).toHaveCount(8);
    const table=section.locator('.pipeline-rank-equivalent');if(info.project.name==='desktop')await table.locator('summary').click();
    for(const before of row.retrieved){const after=row.reranked.find((s:any)=>s.song_id===before.song_id);const cells=table.locator(`[data-ranking-song="${before.song_id}"] td`);await expect(cells.nth(0)).toHaveText(String(before.rank));await expect(cells.nth(1)).toHaveText(String(after.rank));const delta=before.rank-after.rank;await expect(cells.nth(2)).toHaveText(delta>0?`↑ ${delta}`:delta<0?`↓ ${-delta}`:'Unchanged');
      const curve=section.locator(`[data-rank-link="${before.song_id}"] path`);await expect(curve).toHaveAttribute('d',`M8 ${(before.rank-.5)*72}C76 ${(before.rank-.5)*72} 144 ${(after.rank-.5)*72} 212 ${(after.rank-.5)*72}`);
    }
    if(info.project.name==='desktop')await table.locator('summary').click();
    if(info.project.name==='desktop'){
      const mismatch=await section.locator('.pipeline-rank-chart').evaluate(el=>{const svg=el.querySelector('svg')!,left=el.firstElementChild!,labels=Array.from(left.querySelectorAll('.pipeline-rank-label'));return Math.max(...labels.map((label,i)=>{const rect=label.getBoundingClientRect(),point=new DOMPoint(8,(i+.5)*72).matrixTransform(svg.getScreenCTM()!);return Math.abs(point.y-(rect.top+rect.height/2));}));});expect(mismatch).toBeLessThan(1);
    }else await expect(section.locator('[data-mobile-ranking]')).toHaveCount(8);
  }
  await page.evaluate(()=>document.fonts.ready);await section.screenshot({path:`artifacts/movie2song-pipeline-${info.project.name}-ranks.png`});
  const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('movie2song-two-scenes-v2')!));for(const answer of Object.values(state.scenes))expect(answer).toEqual({story:null,feeling:null,stage:0});
  await page.getByRole('radio',{name:'A',exact:true}).check();await page.getByRole('button',{name:'Next: feeling →'}).click();await page.getByRole('radio',{name:'B',exact:true}).check();await page.getByRole('button',{name:'Reveal comparison →'}).click();await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('.cohort-stats')).toContainText('5 participants');
  await page.emulateMedia({reducedMotion:'reduce'});const button=page.getByRole('navigation',{name:'Recommendation steps'}).getByRole('button',{name:'02 Rewrite',exact:true});await button.focus();await page.keyboard.press('Enter');await expect(button).toHaveAttribute('aria-pressed','true');
  for(const width of [1440,1024,390,375]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  expect(requests.some(url=>/api\.openai|streamlit|file:\/\/|E:/.test(url))).toBe(false);
});

test('pending, failed, offline and tie fixtures are explicit; missing data keeps AB usable',async({page})=>{
  const data=await snapshot();data.execution='offline';for(const row of data.cases)for(const stage of ['rewrite','retrieve','rerank'])row.stages[stage].execution='offline';
  await page.route('**/movie2song/movie2song-pipeline.json',r=>r.fulfill({json:data}));await page.goto('/projects/project-04');await expect(page.locator('.movie-pipeline')).toContainText('Offline pipeline');
  const mixed=await snapshot();mixed.cases[0].stages.retrieve.execution='offline';mixed.cases[0].stages.retrieve.model='offline-hash-v1';
  await page.route('**/movie2song/movie2song-pipeline.json',r=>r.fulfill({json:mixed}));await page.reload();await expect(page.locator('.movie-pipeline')).toContainText('Mixed pipeline');await expect(page.locator('.movie-pipeline')).toContainText('Retrieve: offline');
  const tied=structuredClone(data);for(const row of tied.cases){row.reranked=row.retrieved.map((r:any)=>({song_id:r.song_id,rank:r.rank,score:1,reason:null,tied:true}));row.top3=row.reranked.slice(0,3);row.stages.rerank.tie_break='Fixture ties preserve candidate order';}
  await page.route('**/movie2song/movie2song-pipeline.json',r=>r.fulfill({json:tied}));await page.reload();await page.locator('.pipeline-explore>summary').click();await page.getByRole('button',{name:'04 Rerank',exact:true}).click();await expect(page.locator('.pipeline-step-panel')).toContainText('Ties are present');await expect(page.locator('[data-ranking-song] td:last-child')).toHaveText(Array(8).fill('Tie-sensitive'));
  const pending=structuredClone(data);for(const row of pending.cases){row.status='not_run';row.top3=[];row.retrieved=[];row.reranked=[];row.rerank_count=0;for(const value of Object.values(row.stages) as any[]){value.status='not_run';value.execution='none';}}pending.status='failed';pending.cases[0].status='failed';pending.cases[0].stages.rewrite.status='failed';pending.cases[0].stages.rewrite.error={type:'FixtureError',code:'fixture_failure',message:'Synthetic browser fixture'};
  await page.route('**/movie2song/movie2song-pipeline.json',r=>r.fulfill({json:pending}));await page.reload();await expect(page.locator('.pipeline-empty')).toContainText('failed');await page.locator('.pipeline-explore>summary').click();await page.getByRole('button',{name:'02 Rewrite',exact:true}).click();await expect(page.locator('.pipeline-step-panel')).toContainText('fixture_failure');
  await page.getByRole('button',{name:'04 Rerank',exact:true}).click();await expect(page.locator('.pipeline-rank-chart')).toHaveCount(0);
  await page.route('**/movie2song/movie2song-pipeline.json',r=>r.fulfill({status:404}));await page.reload();await expect(page.locator('.movie-pipeline')).toContainText('The saved recommendation could not be loaded.');await expect(page.locator('.pair-song')).toHaveCount(2);
});

test('sync only copies the public whitelist and rejects invalid exports without replacing the last good snapshot',async({},info)=>{
  const temp=await mkdtemp(path.resolve('artifacts',`pipeline-sync-${info.project.name}-`)),exported=path.join(temp,'export'),destination=path.join(temp,'public');await mkdir(exported);await mkdir(destination);
  const text=await readFile('public/movie2song/movie2song-pipeline.json','utf8');await writeFile(path.join(exported,'movie2song-pipeline.json'),text);await writeFile(path.join(exported,'.env'),'UNRELATED_FIXTURE=not-copied');
  const args=['scripts/sync-movie2song-pipeline.mjs','--from-export','--export-dir',exported,'--destination',destination];execFileSync(process.execPath,args,{stdio:'pipe'});
  expect(await readdir(destination)).toEqual(['movie2song-pipeline.json']);
  const newer=JSON.parse(text);newer.run_id+='-sync-fixture';const newerText=JSON.stringify(newer);await writeFile(path.join(exported,'movie2song-pipeline.json'),newerText);execFileSync(process.execPath,args,{stdio:'pipe'});expect(await readFile(path.join(destination,'movie2song-pipeline.json'),'utf8')).toBe(newerText);expect(await readdir(destination)).toEqual(['movie2song-pipeline.json']);
  const broken=JSON.parse(text);broken.cases[0].reranked[0].song_id='invalid-song';await writeFile(path.join(exported,'movie2song-pipeline.json'),JSON.stringify(broken));
  expect(()=>execFileSync(process.execPath,args,{stdio:'pipe'})).toThrow();expect(await readFile(path.join(destination,'movie2song-pipeline.json'),'utf8')).toBe(newerText);
});
