import {openAboutIfMobile} from './navigation-helpers';
import {test,expect} from '@playwright/test';
const slugs=['project-01','project-02','project-05','project-04','future-project-05'];
test('System theme, manual persistence, independent motion and themed pages',async({page},info)=>{
 test.setTimeout(90000);await page.emulateMedia({colorScheme:'dark'});await page.goto('./');
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
 const theme=page.getByRole('button',{name:'Switch to light mode',exact:true});await expect(theme).toHaveAttribute('aria-pressed','true');
 await expect(page.locator('.map-toolbar>button')).toHaveCount(2);await expect(page.locator('.personal-actions>button')).toHaveText(['Contact me','Resume']);
 if(info.project.name==='mobile')expect(await page.locator('.mobile-node-label strong').first().evaluate(e=>getComputedStyle(e).backgroundColor)).toBe('rgba(36, 38, 41, 0.94)');
 const motion=page.locator('.motion-toggle:visible'),before=await motion.getAttribute('aria-pressed');
 await theme.focus();await page.keyboard.press('Enter');await expect(page.locator('html')).toHaveAttribute('data-theme','light');await expect(motion).toHaveAttribute('aria-pressed',before!);
 await page.reload();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await page.getByRole('button',{name:'Switch to dark mode'}).click();
 await expect(page.locator('html')).toHaveAttribute('data-theme','dark');expect(await page.evaluate(()=>localStorage.getItem('atlas-theme'))).toBe('dark');
 await page.screenshot({path:`artifacts/theme-home-${info.project.name}-dark.png`,fullPage:true});
 for(const name of ['Contact me','Resume']){
  await openAboutIfMobile(page);await page.getByRole('button',{name,exact:true}).click();const dialog=page.getByRole('dialog');await expect(dialog).toBeVisible();expect(await dialog.evaluate(e=>getComputedStyle(e).backgroundColor)).not.toBe('rgb(214, 214, 210)');await page.screenshot({path:`artifacts/theme-${name.split(' ')[0]}-${info.project.name}-dark.png`});await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
 }
 for(const slug of slugs){
  await page.goto(`./projects/${slug}/`);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.locator('.project-concept img').evaluate((e:HTMLImageElement)=>e.decode());
  expect(await page.locator('.project-concept img').evaluate(e=>getComputedStyle(e).filter)).toBe('none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(slug==='project-04'){await page.getByRole('link',{name:'See results ↓'}).click();await expect(page.locator('.human-dot')).toHaveCount(19);const filled=await page.locator('.human-dot[fill="#171717"]').first().evaluate(e=>getComputedStyle(e).fill),open=await page.locator('.human-dot[fill="white"]').first().evaluate(e=>getComputedStyle(e).fill);expect(filled).not.toBe(open);expect(filled).not.toBe('rgb(23, 23, 23)');await page.locator('#collected-results').screenshot({path:`artifacts/theme-results-${info.project.name}-dark.png`});}
  if(slug==='project-05'){const deck=await page.locator('.lo-deck').boundingBox(),main=await page.locator('main').boundingBox();expect(deck!.width).toBeCloseTo(main!.width,0);const color=await page.locator('.lo-demo-screen').evaluate(e=>getComputedStyle(e).backgroundColor);await page.evaluate(()=>document.documentElement.dataset.theme='light');expect(await page.locator('.lo-demo-screen').evaluate(e=>getComputedStyle(e).backgroundColor)).toBe(color);await page.evaluate(()=>document.documentElement.dataset.theme='dark');}
  await page.screenshot({path:`artifacts/theme-${slug}-${info.project.name}-dark.png`});
 }
 await page.emulateMedia({media:'print'});expect(await page.getByRole('heading',{level:1}).evaluate(e=>getComputedStyle(e).color)).not.toBe('rgb(236, 233, 225)');await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await page.emulateMedia({media:'screen'});
 await page.goto('./');await expect(page.getByRole('button',{name:'Switch to light mode'})).toBeVisible();await page.getByRole('button',{name:'Switch to light mode'}).click();await page.emulateMedia({colorScheme:'light'});await page.reload();await expect(page.getByRole('button',{name:'Switch to dark mode'})).toBeVisible();
});
