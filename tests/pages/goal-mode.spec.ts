import {enterProject} from './navigation-helpers';
import {test,expect} from '@playwright/test';
test('Goal Mode static recording, filters, navigation and responsive layout',async({page},info)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('#index-project-02')).toHaveText('Goal Mode');
  await expect(page.locator('#island-project-02')).toHaveAttribute('href',/projects\/project-02$/);
  await page.getByRole('button',{name:'Pause motion',exact:true}).click();
  await expect(page.getByRole('button',{name:'Enable motion',exact:true})).toBeVisible();
  await page.screenshot({path:`artifacts/goal-mode-${info.project.name}-home.png`,fullPage:true});
  await enterProject(page,1,'project-02');await page.reload();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Goal Mode');
  await page.getByText('Historical record, full diffs and timeline',{exact:true}).click();
  await expect(page.locator('.gm-caution')).toHaveText('Agent declared complete; subsequent inspection found a regression in preserved behavior.');
  await expect(page.locator('.project-source-link')).toHaveAttribute('href','https://github.com/woaiwuzehe/goal-mode');
  await page.getByText('Explore recorded control checks',{exact:true}).click();
  await expect(page.locator('.gm-event h3')).toHaveText('Old response rejected');await page.getByText('Versions and evidence',{exact:true}).click();await expect(page.locator('.gm-event')).toContainText('Goal v2 · Request v1');
  const previous=page.locator('.gm-recording').getByRole('button',{name:'Previous'}),next=page.locator('.gm-recording').getByRole('button',{name:'Next'});
  await expect(previous).toBeEnabled();await previous.click();await next.click();await expect(page.locator('.gm-event h3')).toHaveText('Old response rejected');
  await page.getByRole('button',{name:'Evidence became stale',exact:true}).click();await expect(page.locator('.gm-event h3')).toHaveText('Completion rejected');await expect(page.locator('.gm-event')).toContainText('stale');
  await page.getByRole('button',{name:'Historical compatibility failure',exact:true}).click();await expect(page.locator('.gm-event')).toContainText('subsequent inspection');
  await page.getByText('Full event list & filter',{exact:true}).click();const filter=page.getByRole('combobox',{name:'Event filter'});
  for(const value of ['test','edit','review','status','all']){await filter.selectOption(value);await expect(previous).toBeDisabled();await expect(page.locator('.gm-event')).toBeVisible();}
  await page.getByText('Full validation record',{exact:true}).click();
  await expect(page.getByRole('cell',{name:'28 tests · passed',exact:true})).toBeVisible();await expect(page.getByRole('cell',{name:'Not run in this audit',exact:true})).toBeVisible();
  await page.screenshot({path:`artifacts/goal-mode-${info.project.name}-detail.png`,fullPage:true});
  for(const width of info.project.name==='mobile'?[390,375,320]:[1440,1024]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator('.goal-mode').evaluate(el=>[...el.querySelectorAll('p,h1,h2,h3')].every(n=>n.getBoundingClientRect().right<=innerWidth))).toBe(true);
  }
  await page.emulateMedia({reducedMotion:'reduce'});await expect(next).toBeEnabled();
  expect(errors).toEqual([]);
});
