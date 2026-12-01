import {enterProject} from './navigation-helpers';
import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const metadata=JSON.parse(await readFile('dist/deploy-meta.json','utf8'));
const site=(path='')=>metadata.base+path.replace(/^\//,'');

test('Pages home, copied direct URL, refresh, all routes and complete two-scene A/B flow',async({page,context},info)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');await expect(page.locator('.map-title h2')).toHaveText('Constellation');
  const index=page.locator('#index-project-04'),building=page.locator('#island-project-04');
  await expect(index).toHaveAttribute('href',site('projects/project-04'));await expect(building).toHaveAttribute('href',site('projects/project-04'));
  await expect(page.locator('.island-3 .window-link')).toHaveAttribute('href',site('projects/project-04'));
  await page.evaluate(()=>document.fonts.ready);expect(await page.evaluate(()=>document.fonts.check('16px "Archive Terminal"'))).toBe(true);
  const css=await page.locator('link[rel=stylesheet]').evaluate(async(link:HTMLLinkElement)=>(await fetch(link.href)).text());
  expect(css).toContain(`${metadata.base}fonts/VT323-Regular.ttf`);expect(css).toContain(`${metadata.base}cursors/hand.svg`);
  await enterProject(page,3,'project-04');await expect(page).toHaveURL(new RegExp(site('projects/project-04')+'$'));
  const response=await page.reload();expect(response?.status()).toBe(200);await expect(page.getByRole('heading',{level:1})).toHaveText('Movie2Song');
  const order=await page.locator('.pair-song').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-song-id')));
  for(let i=0;i<2;i++){
    if(i===1)await page.getByRole('button',{name:'Try the same songs on the next scene →'}).click();
    await expect(page.locator('.scene-content h3')).toHaveText(i?'Back on Set':'Turning Down the Role');
    await page.locator('.scene-content img').evaluate((image:HTMLImageElement)=>image.decode());
    expect(await page.locator('.scene-content img').getAttribute('src')).toContain(`${metadata.base}movie2song/`);
    expect(await page.locator('.pair-song').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-song-id')))).toEqual(order);
    for(const cover of await page.locator('.song-cover img').all())await cover.evaluate((image:HTMLImageElement)=>image.decode());
    await page.getByRole('radio',{name:i?'B':'A',exact:true}).check();await page.getByRole('button',{name:'Next: feeling →'}).click();
    await expect(page.locator('.pair-reveal')).toHaveCount(0);await page.getByRole('radio',{name:'Equally fitting',exact:true}).check();
    await page.getByRole('button',{name:'Reveal comparison →'}).click();await expect(page.locator('#comparison-title')).toHaveText('How the model chose');
    await expect(page.locator('.cross-scene-comparison')).toHaveCount(i?1:0);
  }
  await page.reload();await expect(page.locator('.cross-scene-comparison')).toBeVisible();
  await page.getByRole('link',{name:'See results ↓'}).click();await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('.model-note')).toHaveCount(2);
  const aggregates=await page.request.get(site('movie2song/research-results.json'));expect(aggregates.status()).toBe(200);const aggregateText=await aggregates.text();expect(aggregateText).not.toMatch(/participant-[a-f0-9]{10}|"(?:annotator|raw_choice|participant_id)"\s*:/);
  await page.getByRole('group',{name:'Choose scene'}).getByRole('button',{name:'Back on Set',exact:true}).click();await expect(page.locator('.visitor-choices strong').first()).toContainText('B');
  const snapshot=await page.request.get(site('movie2song/movie2song-preview.json'));expect(snapshot.status()).toBe(200);expect((await snapshot.json()).schema_version).toBe(2);
  const implementation=await page.request.get(site('movie2song/implementation.json'));expect(implementation.status()).toBe(200);expect((await implementation.json()).snippets).toHaveLength(3);
  const pipeline=await page.request.get(site('movie2song/movie2song-pipeline.json'));expect(pipeline.status()).toBe(200);expect((await pipeline.json()).cases).toHaveLength(4);
  await expect(page.locator('.pipeline-top-three>li')).toHaveCount(3);await page.locator('.pipeline-explore>summary').click();await page.getByRole('navigation',{name:'Recommendation steps'}).getByRole('button',{name:'04 Rerank',exact:true}).click();await expect(page.locator('[data-rank-link]')).toHaveCount(8);
  await page.locator('.implementation-details>summary').click();await expect(page.locator('.implementation-excerpt code').first()).toContainText('matching = denominator = 0');
  expect((await page.request.get(site('movie2song/import-info.json'))).status()).toBe(404);
  await page.getByRole('link',{name:'← Back to Constellation'}).click();await expect(page).toHaveURL(new RegExp(metadata.base+'$'));if(info.project.name==='mobile')await expect(page.locator('[data-mobile-project="3"]')).toHaveClass(/selected/);else await expect(index).toBeFocused();
  const copied=await context.newPage();
  for(let i=1;i<=5;i++){
    const response=await copied.goto(site(`projects/project-0${i}`));expect(response?.status()).toBe(200);
    await expect(copied.getByRole('heading',{level:1})).toHaveText(i===1?'DesignRepair':i===2?'Goal Mode':i===4?'Movie2Song':i===5?'Little Orbits':`Project 0${i}`);
  }
  await copied.goto(site('projects/project-01'));await copied.reload();
  await expect(copied.getByRole('region',{name:'Frozen test results'})).toContainText('99/119');
  await expect(copied.locator('.dr-comparison-grid image')).toHaveCount(3);
  const repairSnapshot=await copied.request.get(site('designrepair/designrepair-preview.json'));expect(repairSnapshot.status()).toBe(200);
  await copied.goto(site('projects/not-a-project'));await expect(copied.getByRole('heading',{name:'Project not found.'})).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  expect(errors).toEqual([]);await copied.close();
});
