import {test,expect} from '@playwright/test';
test('Goal Mode static recording, filters, navigation and responsive layout',async({page},info)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto('./');
  await expect(page.locator('#index-project-02')).toHaveText('Goal Mode');
  await expect(page.locator('#island-project-02')).toHaveAttribute('href',/projects\/project-02$/);
  await page.getByRole('button',{name:'Pause motion',exact:true}).click();
  await expect(page.getByRole('button',{name:'Enable motion',exact:true})).toBeVisible();
  await page.screenshot({path:`artifacts/goal-mode-${info.project.name}-home.png`,fullPage:true});
  await page.locator('#index-project-02').click();await page.reload();
  await expect(page.getByRole('heading',{level:1})).toHaveText('Goal Mode');
  await expect(page.locator('.gm-caution')).toHaveText('Agent declared complete; subsequent inspection found a regression in preserved behavior.');
  const previous=page.getByRole('button',{name:'Previous'}),next=page.getByRole('button',{name:'Next'});
  await expect(previous).toBeDisabled();await next.click();await expect(previous).toBeEnabled();await previous.click();
  const filter=page.getByRole('combobox',{name:'Event filter'});
  for(const value of ['test','edit','review','status','all']){await filter.selectOption(value);await expect(previous).toBeDisabled();await expect(page.locator('.gm-event')).toBeVisible();}
  await page.getByText('Offline validation & the prepared real demo',{exact:true}).click();
  await expect(page.getByText('23 runtime and compatibility tests passed.',{exact:false})).toBeVisible();
  await expect(page.getByText('Not run',{exact:true})).toBeVisible();
  await page.screenshot({path:`artifacts/goal-mode-${info.project.name}-detail.png`,fullPage:true});
  for(const width of info.project.name==='mobile'?[390,375,320]:[1440,1024]){
    await page.setViewportSize({width,height:844});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    expect(await page.locator('.goal-mode').evaluate(el=>[...el.querySelectorAll('p,h1,h2,h3')].every(n=>n.getBoundingClientRect().right<=innerWidth))).toBe(true);
  }
  await page.emulateMedia({reducedMotion:'reduce'});await expect(next).toBeEnabled();
  expect(errors).toEqual([]);
});
