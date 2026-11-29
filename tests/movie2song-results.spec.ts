import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const route='/projects/project-04';
const data=async()=>JSON.parse(await readFile('public/movie2song/research-results.json','utf8'));
const model=async()=>JSON.parse(await readFile('public/movie2song/movie2song-preview.json','utf8'));
async function answerScene(page:Page){await page.getByRole('radio',{name:'A',exact:true}).check();await page.getByRole('button',{name:'Next: feeling →'}).click();await page.getByRole('radio',{name:'B',exact:true}).check();await page.getByRole('button',{name:'Reveal comparison →'}).click();}

test('actual counts, states, paired lines, four model judgments, agreement and screenshots',async({page},info)=>{
  const r=await data(),p=await model(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto(route);
  await expect(page.locator('.human-dot')).toHaveCount(0);await expect(page.locator('.human-panel .results-locked')).toHaveCount(2);
  await page.getByRole('button',{name:'Skip to results ↓'}).click();await expect(page.locator('#judgments-title')).toBeFocused();
  await expect(page.locator('.cohort-stats')).toHaveText('5 participants · 2 scenes · 19 song choices · 1 unable to judge');
  await expect(page.locator('.result-finding')).toHaveText('Across both scenes, the model chose As It Was for story and Kaerou for feeling. Human choices were more divided.');
  await expect(page.locator('.human-dot')).toHaveCount(19);
  for(const scene of r.scenes){
    const panel=page.locator(`.human-panel[data-scene="${scene.scene_id}"]`),flow=page.locator(`.flow-panel[data-scene="${scene.scene_id}"]`);
    for(const row of scene.counts){
      const line=panel.locator(`.vote-dimension[data-dimension="${row.dimension}"]`);
      for(const [id,n] of Object.entries(row.votes)){
        const group=line.locator(`[data-answer="${id}"]`);if(n===0&&!p.pair.some((s:any)=>s.song_id===id))continue;
        await expect(group).toHaveAttribute('data-count',String(n));if(p.pair.some((s:any)=>s.song_id===id))await expect(group.locator('.human-dot')).toHaveCount(n as number);
      }
      const saved=p.scenes.find((s:any)=>s.scene_id===scene.scene_id).comparisons[p.default_method][row.dimension];
      await expect(line.locator(`.vote-group[data-answer="${saved.choice}"] .model-mark`)).toHaveText('Model');
      const note=page.locator(`.model-note[data-scene="${scene.scene_id}"]`),result=note.locator(`[data-model-dimension="${row.dimension}"]`);await expect(result).toHaveAttribute('data-model-choice',saved.choice);
      await expect(page.locator('.model-notes>header')).toContainText(saved.source.model);await expect(page.locator('.model-notes time')).toContainText('2026-11-12');
    }
    await expect(flow.locator('.transition-line')).toHaveCount(5);
    for(const combo of scene.transitions)await expect(flow.locator(`[data-transition="${combo.story}|${combo.feeling}"]`)).toHaveCount(combo.count);
    await expect(page.locator(`.agreement-table td[data-scene="${scene.scene_id}"] strong`)).toHaveText([...scene.counts.map((c:any)=>`${c.agreement.matching} / ${c.agreement.denominator}`),`${scene.joint_agreement.matching} / ${scene.joint_agreement.denominator}`]);
    await panel.getByText('Equivalent data table',{exact:true}).click();await expect(panel.locator('table tbody tr')).toHaveCount(10);await panel.getByText('Equivalent data table',{exact:true}).click();
  }
  await expect(page.locator('.consensus-note')).toContainText('0/2 eligible cases. Not computable — not 0%.');
  await expect(page.locator('.formal-study')).not.toHaveAttribute('open');await expect(page.locator('.method-branches>div')).toContainText(['HUMAN','MODEL']);
  await page.evaluate(()=>document.fonts.ready);await page.mouse.move(0,0);
  await page.locator('.movie-research').screenshot({path:`artifacts/movie2song-results-${info.project.name}.png`});
  await page.screenshot({path:`artifacts/movie2song-refined-${info.project.name}-full.png`,fullPage:true});
  await page.locator('.results-main').screenshot({path:`artifacts/movie2song-refined-${info.project.name}-main.png`});
  await page.locator('.results-transitions').screenshot({path:`artifacts/movie2song-refined-${info.project.name}-flow.png`});
  await page.screenshot({path:`artifacts/movie2song-cinema-${info.project.name}-full.png`,fullPage:true});
  await page.locator('.relationship-module').screenshot({path:`artifacts/movie2song-cinema-${info.project.name}-scenes-note.png`});
  await page.locator('.results-main').screenshot({path:`artifacts/movie2song-cinema-${info.project.name}-votes.png`});
  await page.locator('.results-transitions').screenshot({path:`artifacts/movie2song-cinema-${info.project.name}-flow.png`});
  const projectNote=page.locator('.project-note'),noteSummary=projectNote.locator('summary');
  await expect(projectNote.getByText('Choosing a song is already an interpretation.',{exact:false})).toBeHidden();
  await noteSummary.focus();await page.keyboard.press('Enter');await expect(projectNote.locator('details')).toHaveAttribute('open');
  await expect(projectNote.locator('.project-note-question')).toHaveText('What are we hearing when we say a song belongs?');
  await expect(projectNote).toContainText('I want to make these choices visible—the agreements, the hesitations, and the moments when the same scene becomes something different to another person.');
  await projectNote.screenshot({path:`artifacts/movie2song-cinema-${info.project.name}-note-expanded.png`});
  await noteSummary.click();
  const flows=await page.locator('.choice-flow').evaluateAll(elements=>elements.map(el=>({height:el.getBoundingClientRect().height,viewBox:el.getAttribute('viewBox')})));expect(flows[0]).toEqual(flows[1]);
  await expect(page.locator('.results-model-card')).toHaveCount(0);
  for(const width of [1440,1024,390,375]){
    await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const frames=await page.locator('.storyboards img').evaluateAll(els=>els.map(el=>({width:el.getBoundingClientRect().width,fit:getComputedStyle(el).objectFit})));
    for(const frame of frames){expect(frame.width).toBeGreaterThan(260);expect(frame.fit).toBe('contain');}
    for(const chart of await page.locator('.human-panel,.flow-panel').evaluateAll(es=>es.map(e=>getComputedStyle(e).backgroundColor)))expect(chart).toBe('rgb(242, 241, 236)');
  }
  const geometry=await page.locator('.method-diagram-compact').evaluate(el=>{const box=el.getBoundingClientRect(),output=el.querySelector('.method-output')!.getBoundingClientRect(),connector=el.querySelector('.method-connectors')!.getBoundingClientRect();return {centerError:Math.abs((box.left+box.right-output.left-output.right)/2),joinError:Math.abs(connector.bottom-output.top)};});
  expect(geometry.centerError).toBeLessThan(1);expect(geometry.joinError).toBeLessThan(1);
  const fullReason=page.locator('.results-run-details>summary').first();await fullReason.focus();await page.keyboard.press('Enter');await expect(fullReason.locator('..')).toHaveAttribute('open');
  await expect(page.locator('.results-run-details').first()).toContainText(p.scenes[0].comparisons[p.default_method].story.reason);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.human-dot')).toHaveCount(19);
  await page.emulateMedia({media:'print'});
  await expect(page.locator('.scene-window>.window-bar')).toHaveCSS('color','rgb(23, 23, 23)');
  await expect(page.locator('.storyboards article').first()).toHaveCSS('break-inside','avoid');
  if(info.project.name==='desktop')for(const printBackground of [false,true])await page.pdf({path:`artifacts/movie2song-print-background-${printBackground}.pdf`,format:'A4',printBackground});
  expect(errors).toEqual([]);
});

test('research reveal is shared and remembered while scene answers stay independent',async({page})=>{
  await page.goto(route);const before=await page.request.get('/movie2song/research-results.json').then(r=>r.text());
  await answerScene(page);await expect(page.locator('.human-panel').nth(0).locator('.human-dot')).toHaveCount(9);await expect(page.locator('.human-panel').nth(1).locator('.human-dot')).toHaveCount(10);
  await page.getByRole('group',{name:'Choose scene'}).getByRole('button',{name:'Back on Set',exact:true}).click();await expect(page.locator('.pair-reveal')).toHaveCount(0);
  await page.reload();await expect(page.locator('.human-dot')).toHaveCount(19);
  await expect(page.locator('.results-locked')).toHaveCount(0);
  const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('movie2song-two-scenes-v2')!));
  expect(state.scenes['sentimental-value-2025--back-on-set']).toEqual({story:null,feeling:null,stage:0});
  await expect(page.locator('.cross-scene-comparison')).toHaveCount(0);
  expect(await page.request.get('/movie2song/research-results.json').then(r=>r.text())).toBe(before);
  await page.getByRole('button',{name:'Choose again for this scene'}).click();await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('.results-locked')).toHaveCount(0);
});

test('local Show results unlocks both charts across reload without creating scene answers',async({page})=>{
  await page.goto(route);await page.locator('.human-panel').nth(1).getByRole('button',{name:'Show results',exact:true}).click();
  await expect(page.locator('.human-dot')).toHaveCount(19);await page.reload();await expect(page.locator('.results-locked')).toHaveCount(0);
  const state=await page.evaluate(()=>JSON.parse(sessionStorage.getItem('movie2song-two-scenes-v2')!));
  for(const scene of Object.values(state.scenes))expect(scene).toEqual({story:null,feeling:null,stage:0});
  await expect(page.locator('.cross-scene-comparison')).toHaveCount(0);
});

test('fixed song-ID counts survive either shuffled order; unknown pairing and model results stay honest',async({page})=>{
  await page.addInitScript(()=>Object.defineProperty(Crypto.prototype,'getRandomValues',{value:(a:Uint32Array)=>{a[0]=1;return a;}}));
  await page.goto(route);await expect(page.locator('.pair-song').first()).toHaveAttribute('data-song-id','harry-styles-as-it-was');await page.getByRole('button',{name:'Skip to results ↓'}).click();
  await expect(page.locator('.human-panel').first().locator('.vote-dimension').first().locator('[data-answer="fujii-kaze-kaerou"]')).toHaveAttribute('data-count','2');
  const r=await data();for(const s of r.scenes){s.transitions=null;s.joint_agreement=null;}
  await page.route('**/movie2song/research-results.json',route=>route.fulfill({json:r}));await page.reload();await page.getByRole('button',{name:'Skip to results ↓'}).click();
  await expect(page.locator('.transition-line')).toHaveCount(0);await expect(page.getByText('Paired responses pending.',{exact:false})).toHaveCount(2);
  const p=await model();for(const s of p.scenes)s.comparisons={};await page.route('**/movie2song/movie2song-preview.json',route=>route.fulfill({json:p}));await page.reload();await page.getByRole('button',{name:'Skip to results ↓'}).click();
  await expect(page.locator('.vote-dimension .model-mark')).toHaveCount(0);await expect(page.locator('.model-result-rows')).toContainText(['StoryNot runFeelingNot run','StoryNot runFeelingNot run']);
});
