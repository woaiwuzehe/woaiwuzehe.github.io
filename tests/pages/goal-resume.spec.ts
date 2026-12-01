import {test,expect} from '@playwright/test';
import {openAboutIfMobile} from './navigation-helpers';
import {resumeUrls} from '../../src/personal';

test('Goal walkthrough uses the body width and browses its recorded steps',async({page},info)=>{
 await page.goto('./projects/project-02/');
 const demo=page.getByRole('region',{name:'Deterministic goal walkthrough',exact:true}),panel=demo.locator('#gm-walk-panel');
 await expect(panel.getByRole('heading',{name:'Submit a goal',exact:true})).toBeVisible();
 for(const width of info.project.name==='desktop'?[1440,1024,768]:[390,375]){
  await page.setViewportSize({width,height:900});
  const body=(await page.locator('.gm-overview').boundingBox())!,box=(await demo.boundingBox())!;
  expect(box.x).toBeCloseTo(body.x,0);expect(box.width).toBeCloseTo(body.width,0);
  if(width>760){const nav=(await demo.locator('nav').boundingBox())!,content=(await panel.boundingBox())!;expect(nav.x+nav.width).toBeLessThan(content.x);expect(nav.width/box.width).toBeGreaterThan(.22);expect(nav.width/box.width).toBeLessThan(.31);}
  else expect((await panel.boundingBox())!.y).toBeGreaterThan((await demo.locator('nav').boundingBox())!.y+(await demo.locator('nav').boundingBox())!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 const nav=demo.getByRole('navigation',{name:'Walkthrough steps'}),buttons=nav.getByRole('button');
 await buttons.first().focus();await page.keyboard.press('ArrowRight');await expect(buttons.nth(1)).toBeFocused();await expect(buttons.nth(1)).toHaveAttribute('aria-current','step');await expect(panel).toContainText('VALUE = 1');
 await demo.getByRole('button',{name:'Next demo step',exact:true}).click();await expect(panel).toContainText('-VALUE = 1');await expect(panel).toContainText('+VALUE = 2');
 await demo.getByRole('button',{name:'Next demo step',exact:true}).click();await expect(panel).toContainText('2 tests passed');await expect(panel).toContainText('1 test passed');
 await demo.getByRole('button',{name:'Next demo step',exact:true}).click();await expect(panel).toContainText('"verification_accepted": true');await expect(panel).toContainText('"state": "complete"');await expect(demo.getByRole('button',{name:'Next demo step',exact:true})).toBeDisabled();
 await demo.getByRole('button',{name:'Previous demo step',exact:true}).click();await expect(panel.getByRole('heading',{name:'Test',exact:true})).toBeVisible();
 await buttons.first().click();await expect(demo.getByRole('button',{name:'Previous demo step',exact:true})).toBeDisabled();
 await page.emulateMedia({reducedMotion:'reduce'});await page.screenshot({path:`artifacts/goal-walkthrough-${info.project.name}.png`,fullPage:true});
});

test('Resume has a persistent direct link, a bounded frame and native closing',async({page},info)=>{
 // UI checks do not depend on a third-party viewer being reachable in CI.
 // Anonymous access to the real file is checked separately in a clean browser.
 await page.route(resumeUrls.preview,route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="en"><body>External preview fixture</body></html>'}));
 await page.goto('./');await openAboutIfMobile(page);await page.getByRole('button',{name:'Resume',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Resume',exact:true});
 const link=dialog.getByRole('link',{name:'Open resume',exact:false});await expect(link).toHaveAttribute('href',resumeUrls.view);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');
 const frame=dialog.locator('iframe');await expect(frame).toHaveAttribute('src',resumeUrls.preview);await expect(frame).toHaveAttribute('title',/Zeheng Wu resume/);
 await expect(dialog.getByRole('heading',{name:/Profile|Experience|Education|Skills/})).toHaveCount(0);await expect(dialog.locator('.missing-info')).toHaveCount(0);
 for(const width of info.project.name==='desktop'?[1440,768]:[390,375]){
  await page.setViewportSize({width,height:760});const d=(await dialog.boundingBox())!,f=(await frame.boundingBox())!,close=(await dialog.getByRole('button',{name:'Close dialog'}).boundingBox())!;
  expect(d.y).toBeGreaterThanOrEqual(0);expect(d.y+d.height).toBeLessThanOrEqual(760);expect(f.x+f.width).toBeLessThanOrEqual(d.x+d.width);expect(close.y).toBeGreaterThanOrEqual(d.y);expect(f.height).toBeGreaterThan(250);expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
 await dialog.getByRole('button',{name:'Close dialog'}).focus();await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();
});
