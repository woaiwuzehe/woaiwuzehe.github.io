import {test,expect} from '@playwright/test';
test('Little Orbits navigation, real assets, code and responsive layout',async({page},info)=>{
  await page.goto('/');
  await expect(page.locator('#index-project-05')).toHaveText('Little Orbits');
  await expect(page.locator('.island-4 .window-link')).toHaveAttribute('href','/projects/project-05');
  await expect(page.locator('.island-4 [data-sphere]')).toHaveCount(2);
  expect(await page.locator('.island-4 .device').evaluate(el=>[...el.querySelectorAll('[fill],[stroke]')].some(e=>/e50070|d50065/i.test(`${e.getAttribute('fill')} ${e.getAttribute('stroke')}`)))).toBe(false);
  await page.locator('#index-project-05').click();
  await expect(page).toHaveTitle('Little Orbits — Zeheng Wu');
  await expect(page.getByRole('heading',{name:'Little Orbits',exact:true})).toBeVisible();
  await expect(page.getByRole('link',{name:'← Back to Constellation'})).toBeVisible();
  await expect(page.locator('.lo-dynamic-island')).toBeVisible();
  await expect(page.locator('.lo-home-indicator')).toBeVisible();
  await expect(page.locator('.lo-phone-body')).toHaveCSS('background-color','rgb(36, 37, 41)');
  for(const width of [1440,768,390,360]){
    await page.setViewportSize({width,height:900});
    await page.locator('.lo-section').last().scrollIntoViewIfNeeded();
    await page.locator('.lo-hero').scrollIntoViewIfNeeded();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBeTruthy();
    expect(await page.locator('.lo-picture img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).naturalWidth>0))).toBeTruthy();
  }
  await page.setViewportSize({width:info.project.name==='desktop'?1440:390,height:900});
  await page.locator('.lo-hero').scrollIntoViewIfNeeded();
  await page.screenshot({path:`artifacts/little-orbits-${info.project.name}-full.png`,fullPage:true});
  await page.getByText('Read the satellite transaction',{exact:true}).focus();
  await page.keyboard.press('Enter');
  await expect(page.locator('.lo-code pre')).toContainText('BEGIN IMMEDIATE');
  await expect(page.locator('.lo-code pre')).toContainText('status.version != body.status_version');
  await page.setViewportSize({width:info.project.name==='desktop'?1440:390,height:900});
  await page.locator('.lo-hero').scrollIntoViewIfNeeded();
  await page.screenshot({path:`artifacts/little-orbits-${info.project.name}-code.png`,fullPage:true});
  await page.reload();
  await expect(page.locator('.lo-hero h1')).toHaveText('Little Orbits');
  await page.getByRole('link',{name:'← Back to Constellation'}).click();
  await expect(page).toHaveURL('/');
  await page.screenshot({path:`artifacts/little-orbits-${info.project.name}-constellation.png`,fullPage:true});
});
