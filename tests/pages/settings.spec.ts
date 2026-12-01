import {test,expect} from '@playwright/test';
import {openAboutIfMobile} from './navigation-helpers';
test('Personal entries and shared settings remain accessible across routes',async({page},info)=>{
 await page.goto('./');
 if(info.project.name==='desktop'){
  const intro=(await page.locator('.intro').boundingBox())!,a=(await page.locator('.personal-actions').boundingBox())!,index=(await page.locator('.sidebar>nav').boundingBox())!;
  expect(a.y-intro.y-intro.height).toBeCloseTo(24,0);expect(index.y-a.y-a.height).toBeCloseTo(32,0);
 }else await expect(page.locator('.mobile-home-bar')).toBeVisible();
 const motion=page.locator('.motion-toggle:visible'),theme=page.locator('.theme-toggle:visible');
 for(const button of [motion,theme]){const r=(await button.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(40);expect(r.height).toBeGreaterThanOrEqual(40);}
 await theme.focus();await expect(theme.getByRole('tooltip')).toBeVisible();await page.keyboard.press('Enter');await expect(theme).toHaveAttribute('aria-pressed','true');
 await motion.click();await expect(motion).toHaveAttribute('aria-pressed','false');
 for(const slug of ['project-01','project-02','project-05','project-04','future-project-05']){
  await page.goto(`./projects/${slug}/`);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.project-top .theme-toggle')).toBeVisible();
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.locator('.theme-toggle:visible').click();await page.reload();await expect(page.locator('.theme-toggle:visible')).toHaveAttribute('aria-label','Switch to dark mode');
 await page.locator('.project-top>a').click();await expect(page.locator('.motion-toggle:visible')).toHaveAttribute('aria-pressed','false');
 await openAboutIfMobile(page);await page.getByRole('button',{name:'Contact me',exact:true}).click();await expect(page.getByRole('dialog',{name:'Contact me',exact:true})).toBeVisible();await page.keyboard.press('Escape');
 await expect(page.getByRole('dialog')).toHaveCount(0);await page.screenshot({path:`artifacts/settings-home-${info.project.name}.png`});
});
