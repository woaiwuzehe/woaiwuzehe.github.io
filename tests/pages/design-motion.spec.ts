import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';
const snapshot=JSON.parse(readFileSync('public/design-into-motion/replay.json','utf8'));
test('Homepage metadata and project actions share the published motion record',async({page},info)=>{
 await page.emulateMedia({colorScheme:'light'});await page.goto('./');
 const row=page.locator('.project-index tbody tr').last();await expect(row.locator('td').first()).toHaveText('2024');
 const tag=row.locator('.type-tag');await expect(tag).toHaveText('Robotics / Research');await expect(tag).toHaveClass(/has-type/);
 await expect(row.locator('a')).toHaveAttribute('href','/projects/future-project-05');
 const card=info.project.name==='mobile'?page.locator('#project-preview'):page.locator('.island-2 .project-window');
 if(info.project.name==='mobile')await page.locator('[data-mobile-project="4"]').tap();
 await expect(card).toContainText('Replaying robotic workflows to see what incomplete logs can verify.');await expect(card).toContainText('Robotics / Research');
 const action=card.getByRole('link',{name:info.project.name==='mobile'?'View project':'Open Design into Motion project',exact:false});await expect(action).toHaveAttribute('href','/projects/future-project-05');
 if(info.project.name==='desktop'){
  const status=(await card.locator('.window-status').boundingBox())!,button=(await action.boundingBox())!,type=(await card.locator('.window-type').boundingBox())!;
  expect(button.x+button.width).toBeCloseTo(status.x+status.width,0);expect(type.x+type.width).toBeLessThanOrEqual(button.x);
  expect(await tag.evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgb(23, 23, 23)');
  expect(await tag.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
 }else{
  const footer=(await card.locator('.motion-preview-status').boundingBox())!,button=(await action.boundingBox())!;
  expect(button.x+button.width).toBeCloseTo(footer.x+footer.width,0);
 }
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.screenshot({path:`artifacts/design-motion-home-${info.project.name}.png`,fullPage:true});
 await action.click();await expect(page.getByRole('heading',{level:1})).toHaveText('Design into Motion');await page.getByRole('link',{name:'Replay a run ↓'}).click();await expect(page.locator('.dim-replay')).toBeVisible();
});
test('Python judgments, record boundaries and evidence stay aligned in replay',async({page},info)=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./projects/future-project-05/');await page.reload();
 await expect(page.getByRole('heading',{level:1})).toHaveText('Design into Motion');
 await expect(page.locator('.project-source-link')).toHaveCount(0);
 await expect(page.locator('.dim-pending')).toHaveCount(2);
 await expect(page.getByText('Prototype video — pending',{exact:true})).toBeVisible();
 await page.getByRole('link',{name:'Replay a run ↓',exact:true}).click();
 const replay=page.locator('.dim-replay');await expect(replay.locator('.window-bar')).toHaveText('Simulated execution trace');
 for(const item of snapshot.runs){
  await replay.getByRole('button',{name:item.case_name,exact:true}).click();
  await replay.getByRole('combobox',{name:'Run record'}).selectOption(item.id);
  await expect(replay.locator('.dim-result')).toHaveClass(new RegExp(item.verdict));
  await expect(replay.locator('.dim-check').first()).toContainText(item.checks[0].reason);
  await expect(replay.locator('.dim-record-end')).toContainText((item.coverage.end_ms/1000).toFixed(2));
  await expect(replay.locator('.dim-events button')).toHaveCount(item.events.length);
  for(const id of item.checks[0].event_ids){await replay.locator('.dim-evidence-links').getByRole('button',{name:id,exact:true}).click();await expect(replay.locator('.dim-events button[aria-current=step]')).toContainText(id);}
 }
 await replay.getByRole('button',{name:'Soft, Jiggly, Breathing',exact:true}).click();
 await replay.getByRole('combobox',{name:'Run record'}).selectOption('pressure-truncated');
 await expect(replay).toContainText('Window: [1.00 s, 4.00 s], inclusive. Record end: 2.50 s.');
 const widths=info.project.name==='desktop'?[1440,1024]:[390,360];
 for(const width of widths){await page.setViewportSize({width,height:info.project.name==='desktop'?1000:844});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const panel=(await replay.boundingBox())!,section=(await page.locator('.dim-section').first().boundingBox())!;expect(panel.width).toBeCloseTo(section.width,0);expect(panel.x).toBeCloseTo(section.x,0);await replay.screenshot({path:`artifacts/design-motion-replay-${width}.png`});}
 await page.evaluate(()=>scrollTo(0,0));await page.screenshot({path:`artifacts/design-motion-full-${info.project.name}.png`,fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});
 await replay.getByRole('combobox',{name:'Run record'}).selectOption('pressure-timeout');await expect(replay.locator('.dim-result')).toHaveText('Fail');
 await replay.getByRole('button',{name:'Whale Chair',exact:true}).click();await replay.getByRole('combobox',{name:'Run record'}).selectOption('tool-wrong');await expect(replay.locator('.dim-check')).toContainText('wrong or explicitly not ready');
 await replay.locator('.dim-evidence-links button').first().focus();await page.keyboard.press('Enter');await expect(replay.locator('.dim-events button[aria-current=step]')).toContainText('change-1');
 expect(errors).toEqual([]);
});
test('Missing static data leaves case descriptions and pending media usable',async({page})=>{
 await page.route('**/design-into-motion/replay.json',route=>route.fulfill({status:404,body:'Missing'}));
 await page.goto('./projects/future-project-05/');await expect(page.getByRole('status')).toContainText('Replay data could not be loaded');
 await expect(page.getByRole('heading',{name:'Whale Chair',exact:true})).toBeVisible();await expect(page.getByText('Fabrication images — pending',{exact:true})).toBeVisible();
});
