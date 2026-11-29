import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const repository='https://github.com/woaiwuzehe/movie2song';
const pinned='9c01f812c911044f3aa61a622627d5804ea2797f';
test('current case status, archived pilot, pinned code, clipboard and responsive screenshots',async({page,context},info)=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  const code=JSON.parse(await readFile('public/movie2song/implementation.json','utf8'));
  await page.goto('/projects/project-04');await page.evaluate(()=>document.fonts.ready);
  await expect(page.locator('.case-status')).toContainText(['Human responses collected']);
  await expect(page.locator('.case-status')).toContainText('5 participants · 19/20 valid answers');
  await expect(page.locator('.case-status')).toContainText('Model run complete');
  await expect(page.locator('.case-status')).toContainText('4/4 saved judgments');
  await expect(page.locator('.pending-metrics')).toHaveCount(0);
  await expect(page.locator('.formal-study')).not.toHaveAttribute('open');
  await expect(page.locator('.implementation-details')).not.toHaveAttribute('open');
  await expect(page.getByText('Evaluation in progress',{exact:true})).toHaveCount(0);
  await expect(page.locator('.consensus-note')).toBeHidden();
  await expect(page.getByRole('link',{name:'View source ↗',exact:true})).toHaveAttribute('href',repository);
  const link=page.getByRole('link',{name:'View implementation ↗',exact:true});
  await expect(link).toHaveAttribute('href',`${repository}/blob/${pinned}/movie2song/curated_evaluation.py#L41-L47`);
  await expect(link).toHaveAttribute('rel','noopener noreferrer');
  await page.screenshot({path:`artifacts/movie2song-status-${info.project.name}-default.png`,fullPage:true});
  await page.getByRole('button',{name:'Skip to results ↓'}).click();await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('.transition-line')).toHaveCount(10);
  await page.screenshot({path:`artifacts/movie2song-status-${info.project.name}-results.png`,fullPage:true});
  const summary=page.locator('.implementation-details>summary');await summary.focus();await page.keyboard.press('Enter');
  await expect(page.locator('.implementation-details')).toHaveAttribute('open');
  await expect(page.locator('.implementation-access')).toContainText('private');
  await expect(page.locator('.implementation-excerpt').first().locator('code')).toHaveText(code.snippets[0].code);
  await page.getByRole('button',{name:'Copy Exploratory paired agreement',exact:true}).click();await expect(page.locator('.copy-feedback').first()).toHaveText('Copied.');
  expect((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n')).toBe(code.snippets[0].code);
  await page.locator('.under-the-hood').screenshot({path:`artifacts/movie2song-status-${info.project.name}-code.png`});
  await page.locator('.implementation-dependencies>summary').click();await expect(page.locator('.implementation-excerpt')).toHaveCount(3);
  for(const width of [1440,1024,390,375]){await page.setViewportSize({width,height:850});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  await page.locator('.formal-study>summary').click();await expect(page.locator('.formal-study')).toContainText('The earlier 16-pair pilot has not completed human annotation. It is separate from the two-scene case study presented above.');
  await expect(page.locator('.formal-study')).toContainText('nDCG@5');
  await expect(page.locator('.formal-study')).toContainText('data/ab/pairs_manifest.json');
  await page.locator('.results-limitations>summary').click();await expect(page.locator('.consensus-note')).toBeVisible();await expect(page.locator('.consensus-note')).toContainText('0/2 eligible cases. Not computable — not 0%.');
});

test('missing live judgments and missing human data cannot claim completion',async({page})=>{
  const snapshot=JSON.parse(await readFile('public/movie2song/movie2song-preview.json','utf8'));
  for(const scene of snapshot.scenes)scene.comparisons={};
  await page.route('**/movie2song/movie2song-preview.json',r=>r.fulfill({json:snapshot}));
  await page.route('**/movie2song/research-results.json',r=>r.fulfill({status:404}));
  await page.goto('/projects/project-04');
  await expect(page.locator('.case-status')).toContainText('Human responses unavailable');
  await expect(page.locator('.case-status')).toContainText('Model run incomplete');
  await expect(page.getByText('Model run complete',{exact:true})).toHaveCount(0);
});

test('pipeline code uses exact local source, preserves the paired example and copies correctly',async({page,context},info)=>{
  await context.grantPermissions(['clipboard-read','clipboard-write']);
  const data=JSON.parse(await readFile('public/movie2song/implementation.json','utf8'));
  await page.setViewportSize({width:info.project.name==='desktop'?1440:375,height:900});await page.goto('/projects/project-04');
  await page.locator('.implementation-details>summary').click();await expect(page.locator('.implementation-pipeline')).not.toHaveAttribute('open');
  const summary=page.locator('.implementation-pipeline>summary');await summary.focus();await page.keyboard.press('Enter');
  const panel=page.locator('.implementation-pipeline');await expect(panel).toHaveAttribute('open');await expect(panel.locator('code').first()).toHaveText(data.pipeline.snippets[0].code);
  await expect(panel).toContainText('local ML source · not pushed');await expect(panel.getByRole('link',{name:'View pipeline repository ↗'})).toHaveAttribute('href',repository);
  await panel.getByRole('button',{name:'Copy Rewrite → retrieve → rerank',exact:true}).click();await expect(panel.locator('.copy-feedback').first()).toHaveText('Copied.');
  expect((await page.evaluate(()=>navigator.clipboard.readText())).replace(/\r\n/g,'\n')).toBe(data.pipeline.snippets[0].code);
  await panel.locator('.implementation-dependencies>summary').click();await expect(panel.locator('code').last()).toHaveText(data.pipeline.snippets[1].code);await expect(panel.locator('.implementation-source a')).toHaveAttribute('href',data.pipeline.snippets[1].url);
  await panel.screenshot({path:`artifacts/movie2song-pipeline-code-${info.project.name}.png`});
  for(const width of [1440,1024,390,375]){await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);}
  await expect(page.locator('.implementation-details>.implementation-excerpt code')).toHaveText(data.snippets[0].code);
});
