import {test,expect,type Page} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
const route='/projects/project-04',json='/movie2song/movie2song-preview.json';
const fixture=async()=>JSON.parse(await readFile('public/movie2song/movie2song-preview.json','utf8'));
const chooser=(page:Page,title:string)=>page.getByRole('group',{name:'Choose scene',exact:true}).getByRole('button',{name:title,exact:true});
async function answerBoth(page:Page,story='A',feeling='B'){
  await page.getByRole('radio',{name:story,exact:true}).check();await page.getByRole('button',{name:'Next: feeling →'}).click();
  await page.getByRole('radio',{name:feeling,exact:true}).check();await page.getByRole('button',{name:'Reveal comparison →'}).click();
}
const orderOf=async(page:Page)=>{await expect(page.locator('.pair-song')).toHaveCount(2);return page.locator('.pair-song').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('data-song-id')));};
test('two complete scenes: synced frames, stable A/B, independent answers, gated cross-scene table and restoration',async({page},info)=>{
  const data=await fixture(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('/');await expect(page.locator('.island-3 .window-body p')).toHaveText('Matching film scenes to songs by story and mood.');
  await page.locator('#index-project-04').click();await page.reload();await expect(page).toHaveTitle('Movie2Song — Zeheng Wu');
  await expect(page.getByRole('heading',{level:1})).toHaveText('Movie2Song');
  await expect(chooser(page,data.scenes[0].title)).toHaveAttribute('aria-pressed','true');
  const order=await orderOf(page);expect(new Set(order)).toEqual(new Set(data.pair.map((s:any)=>s.song_id)));
  await expect(page.locator('.cross-scene-comparison,.pair-reveal,.run-details')).toHaveCount(0);await expect(page.locator('.case-votes')).toHaveCount(0);
  for(const [i,s] of data.scenes.entries()){
    if(i===1)await page.getByRole('button',{name:'Try the same songs on the next scene →'}).click();
    await expect(chooser(page,s.title)).toHaveAttribute('aria-pressed','true');
    await expect(page.locator('.scene-content h3')).toHaveText(s.title);
    await expect(page.locator('.scene-description-full')).toHaveText(s.description.split('. ')[0]+'.');
    await expect(page.locator('.scene-description-short')).toHaveText(s.description.split('. ')[0]+'.');
    if(info.project.name==='mobile'){await expect(page.locator('.scene-description-full')).toBeHidden();await expect(page.locator('.scene-description-short')).toBeVisible();}
    const image=page.locator('.scene-content img');await image.evaluate((image:HTMLImageElement)=>image.decode());
    await expect(image).toHaveAttribute('src',i===0?/back-on-set\.svg\.png$/:/turning-down-the-role\.png$/);
    expect(await orderOf(page)).toEqual(order);await expect(page.getByRole('button',{name:'Next: feeling →'})).toBeDisabled();
    for(const card of await page.locator('.pair-song').all()){
      const id=await card.getAttribute('data-song-id'),song=data.pair.find((p:any)=>p.song_id===id);
      await expect(card.locator('.listen-link')).toHaveAttribute('href',song.listen_url);await expect(card.locator('.listen-link')).toHaveAttribute('aria-label',`Listen to ${song.title} — opens in a new tab`);await expect(card.locator('.listen-record-icon')).toHaveCount(1);
      await card.locator('.song-cover img').evaluate((img:HTMLImageElement)=>img.decode());expect((await card.locator('.song-cover').boundingBox())!.width).toBe(48);
      await expect(card.locator('.listen-link')).toHaveCSS('width','40px');
    }
    if(i===0){await page.evaluate(()=>document.fonts.ready);await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`artifacts/movie2song-two-scenes-${info.project.name}-initial.png`,fullPage:true});}
    await answerBoth(page,i===0?'A':'B',i===0?'B':'Equally fitting');
    await expect(page.locator('.visitor-choices [data-choice]').first()).toHaveAttribute('data-choice',order[i]!);
    await expect(page.locator('#comparison-title')).toHaveText('How the model chose');
    if(i===0){await expect(page.locator('.cross-scene-comparison')).toHaveCount(0);await expect(page.locator('.model-choices strong').first()).toContainText('As It Was');await expect(page.locator('.model-choices strong').last()).toContainText('帰ろう');}
    else{await expect(page.locator('.cross-scene-comparison')).toBeVisible();await expect(page.locator('.changed-answer')).toHaveText(['Yes','Yes']);await expect(page.locator('.model-choices strong').first()).toContainText('As It Was');}
  }
  await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('.cohort-stats')).toContainText('5 participants');
  const a=(await page.locator('.scene-window').boundingBox())!,b=(await page.locator('.songs-window').boundingBox())!;
  if(info.project.name==='desktop'){expect(a.y).toBe(b.y);expect(a.x+a.width).toBeLessThan(b.x);}else expect(a.y+a.height).toBeLessThan(b.y);
  await page.evaluate(()=>scrollTo(0,0));await page.mouse.move(0,0);await page.screenshot({path:`artifacts/movie2song-two-scenes-${info.project.name}.png`,fullPage:true});
  await chooser(page,data.scenes[0].title).click();await expect(page.locator('.visitor-choices [data-choice]').first()).toHaveAttribute('data-choice',order[0]!);
  await expect(page.locator('.model-choices strong').first()).toContainText('As It Was');await expect(page.locator('.model-choices strong').last()).toContainText('帰ろう');
  await page.reload();expect(await orderOf(page)).toEqual(order);await expect(page.locator('.cross-scene-comparison')).toBeVisible();
  await chooser(page,data.scenes[1].title).click();await expect(page.locator('.visitor-choices strong').last()).toHaveText('Equally fitting');
  await page.getByText('Run details',{exact:true}).click();await expect(page.getByRole('group',{name:'Saved scene'}).getByRole('button',{name:'Back on Set',exact:true})).toHaveAttribute('aria-pressed','true');
  await expect(page.locator('.run-source')).toContainText('artifacts/ab/offline/full_run.json');await expect(page.locator('.saved-comparison-details')).toContainText('gpt-4.1-mini-2025-04-14');await expect(page.locator('.saved-comparison-details')).toContainText('direct_pairwise_responses');
  await page.getByRole('link',{name:'← Back to Constellation'}).click();await expect(page.locator('#index-project-04')).toBeFocused();await expect(page.locator('.island-3')).toHaveClass(/highlight/);
  expect(errors).toEqual([]);
});

test('partial answers survive switching; reset clears only one scene and hides the combined table',async({page})=>{
  await page.goto(route);await page.getByRole('radio',{name:'A',exact:true}).check();await chooser(page,'Back on Set').click();await answerBoth(page,'B','A');
  await expect(page.locator('.cross-scene-comparison')).toHaveCount(0);await chooser(page,'Turning Down the Role').click();await expect(page.getByRole('radio',{name:'A',exact:true})).toBeChecked();
  await page.getByRole('button',{name:'Next: feeling →'}).click();await expect(page.locator('.pair-reveal')).toHaveCount(0);
  await page.getByRole('radio',{name:'B',exact:true}).check();await page.getByRole('button',{name:'Reveal comparison →'}).click();await expect(page.locator('.cross-scene-comparison')).toBeVisible();
  await page.getByRole('button',{name:'Choose again for this scene'}).click();await expect(page.locator('.cross-scene-comparison')).toHaveCount(0);
  await chooser(page,'Back on Set').click();await expect(page.locator('.visitor-choices strong')).toHaveCount(2);
});

test('missing saved comparisons never synthesize an answer from full rankings',async({page})=>{
  const data=await fixture();for(const s of data.scenes)s.comparisons={};await page.route(`**${json}`,r=>r.fulfill({json:data}));await page.goto(route);
  await answerBoth(page);await expect(page.locator('#comparison-title')).toHaveText('Model comparison pending');
  await page.getByRole('button',{name:'Try the same songs on the next scene →'}).click();await answerBoth(page,'Equally fitting','Equally fitting');
  await expect(page.locator('#comparison-title')).toHaveText('Model comparison pending');await expect(page.locator('.cross-scene-comparison')).toBeVisible();
});

test('live-result fixture is scene/pair/method-specific and hidden until both answers',async({page})=>{
  const data=await fixture();for(const result of Object.values(data.scenes[0].comparisons[data.default_method]) as any[])result.source.status='offline';for(const [dimension,result] of Object.entries(data.scenes[1].comparisons[data.default_method]) as [string,any][]){result.source.status='live';result.reason=`Test-only saved ${dimension} evidence.`;}
  await page.route(`**${json}`,r=>r.fulfill({json:data}));await page.goto(route);await answerBoth(page);await expect(page.locator('#comparison-title')).toHaveText('Offline baseline');
  await chooser(page,'Back on Set').click();await expect(page.getByText('How the model chose',{exact:true})).toHaveCount(0);await answerBoth(page);
  await expect(page.locator('#comparison-title')).toHaveText('How the model chose');await page.locator('.pair-reveal .run-details>summary').click();await expect(page.locator('.saved-comparison-details')).toContainText('Test-only saved story evidence.');
});

test('keyboard, missing covers/listen links and small widths remain usable',async({page})=>{
  await page.route('**/movie2song/covers/*.jpg',r=>r.fulfill({status:404,body:'Missing'}));await page.goto(route);await expect(page.locator('.pair-song .cover-fallback')).toHaveCount(2);
  await page.getByRole('radio',{name:'A',exact:true}).focus();await page.keyboard.press('Space');await page.getByRole('button',{name:'Next: feeling →'}).focus();await page.keyboard.press('Enter');
  await page.getByRole('radio',{name:'Equally fitting',exact:true}).focus();await page.keyboard.press('Space');await page.getByRole('button',{name:'Reveal comparison →'}).click();
  await chooser(page,'Back on Set').click();await answerBoth(page);for(const width of [320,390,768,1366]){await page.setViewportSize({width,height:800});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  const data=await fixture();for(const song of data.pair)song.listen_url='';await page.route(`**${json}`,r=>r.fulfill({json:data}));await page.reload();await expect(page.locator('.listen-link')).toHaveCount(0);await expect(page.locator('.listen-pending')).toHaveCount(2);
});

test('disabled storage, unknown JSON and byte-exact imported schema 2',async({page})=>{
  const bytes=await readFile('public/movie2song/movie2song-preview.json'),info=JSON.parse(await readFile('public/movie2song/import-info.json','utf8'));
  expect(createHash('sha256').update(bytes).digest('hex')).toBe(info.sha256);expect(JSON.parse(bytes.toString()).schema_version).toBe(2);
  await page.addInitScript(()=>Object.defineProperty(Storage.prototype,'setItem',{value:()=>{throw Error('disabled');}}));
  await page.route(`**${json}`,r=>r.fulfill({status:404,body:'Missing'}));await page.goto(route);await expect(page.getByText('Preview unavailable.',{exact:false})).toBeVisible();await page.unroute(`**${json}`);await page.getByRole('button',{name:'Retry'}).click();
  await answerBoth(page);await chooser(page,'Back on Set').click();await answerBoth(page);await expect(page.locator('.cross-scene-comparison')).toBeVisible();
});
