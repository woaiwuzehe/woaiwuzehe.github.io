import {test,expect} from '@playwright/test';
test('Personal entries and shared icon settings remain accessible across routes',async({page},info)=>{
 await page.goto('./');
 const actions=page.locator('.personal-actions'),intro=(await page.locator('.intro').boundingBox())!,a=(await actions.boundingBox())!,index=(await page.locator('.sidebar>nav').boundingBox())!;
 expect(a.y-intro.y-intro.height).toBeCloseTo(24,0);expect(index.y-a.y-a.height).toBeCloseTo(32,0);expect(a.x).toBeCloseTo(intro.x,0);
 await expect(page.getByRole('button',{name:'Contact me',exact:true})).toHaveCount(1);await expect(page.getByRole('button',{name:'Resume',exact:true})).toHaveCount(1);
 await expect(page.locator('.map-toolbar>button')).toHaveCount(2);
 const motion=page.locator('.motion-toggle'),theme=page.locator('.theme-toggle');
 for(const button of [motion,theme]){const b=(await button.boundingBox())!;expect(b.width).toBeGreaterThanOrEqual(40);expect(b.height).toBeGreaterThanOrEqual(40);await expect(button.locator('svg')).toHaveAttribute('aria-hidden','true');}
 await theme.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');await expect(theme.getByRole('tooltip')).toBeVisible();
 await page.keyboard.press('Enter');await expect(theme).toHaveAttribute('aria-label','Switch to light mode');await expect(theme).toHaveAttribute('aria-pressed','true');
 await motion.click();await expect(motion).toHaveAttribute('aria-label','Enable motion');await expect(motion).toHaveAttribute('aria-pressed','false');
 for(const slug of ['project-01','project-02','project-05','project-04','future-project-05']){
  await page.goto(`./projects/${slug}/`);await expect(page.locator('.project-top .theme-toggle')).toHaveCount(1);await expect(page.locator('html')).toHaveAttribute('data-theme','dark');await expect(page.locator('.motion-toggle')).toHaveCount(0);
  const t=(await page.locator('.project-top .theme-toggle').boundingBox())!,n=(await page.locator('.project-count').boundingBox())!;expect(t.x).toBeGreaterThan(n.x+n.width+8);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await page.locator('.theme-toggle').click();await expect(page.locator('html')).toHaveAttribute('data-theme','light');await page.reload();await expect(page.locator('.theme-toggle')).toHaveAttribute('aria-label','Switch to dark mode');
 await page.locator('.project-top>a').click();await expect(page.locator('.motion-toggle')).toHaveAttribute('aria-pressed','false');
 await actions.getByRole('button',{name:'Contact me'}).click();await expect(page.getByRole('dialog',{name:'Contact me',exact:true})).toBeVisible();await page.keyboard.press('Escape');await expect(actions.getByRole('button',{name:'Contact me'})).toBeFocused();
 await page.screenshot({path:`artifacts/settings-home-${info.project.name}.png`,fullPage:true});
 await page.goto('./projects/project-04/');await page.screenshot({path:`artifacts/settings-project-${info.project.name}.png`});
});
