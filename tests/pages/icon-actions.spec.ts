import {openAboutIfMobile} from './navigation-helpers';
import {test,expect} from '@playwright/test';
test('Copy icon confirms a real clipboard write, resets, and exposes keyboard tooltip',async({page,context})=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);await page.goto('./');await openAboutIfMobile(page);await page.getByRole('button',{name:'Contact me',exact:true}).click();
 const dialog=page.getByRole('dialog',{name:'Contact me',exact:true}),copy=dialog.getByRole('button',{name:'Copy email address',exact:true});
 await expect(copy).toHaveAttribute('data-copy-state','idle');expect((await copy.boundingBox())!.width).toBeGreaterThanOrEqual(44);
 expect((await copy.boundingBox())!.height).toBeGreaterThanOrEqual(44);await copy.focus();await page.keyboard.press('Tab');await page.keyboard.press('Shift+Tab');
 await expect(copy.getByRole('tooltip')).toHaveText('Copy email');await expect(copy.getByRole('tooltip')).toBeVisible();
 await copy.click();await expect(copy).toHaveAttribute('data-copy-state','success');await expect(dialog.getByRole('status')).toHaveText('Email copied.');
 expect(await page.evaluate(()=>navigator.clipboard.readText())).toBe('zeheng_wu@berkeley.edu');
 await expect(copy).toHaveAttribute('data-copy-state','idle',{timeout:5000});
});
test('A failed clipboard write never shows a success icon and keeps readable feedback',async({page})=>{
 await page.addInitScript(()=>Object.defineProperty(navigator,'clipboard',{value:{writeText:async()=>{throw Error('Denied');}}}));
 await page.goto('./');await openAboutIfMobile(page);await page.getByRole('button',{name:'Contact me',exact:true}).click();const dialog=page.getByRole('dialog',{name:'Contact me',exact:true});
 const copy=dialog.getByRole('button',{name:'Copy email address',exact:true});await copy.click();await expect(copy).toHaveAttribute('data-copy-state','idle');await expect(dialog.getByRole('status')).toContainText('Copy unavailable.');
});
test('Project actions stay links; fifth slot opens the workflow research page',async({page},info)=>{
 await page.goto('./');
 const real=['DesignRepair','Goal Mode','Little Orbits','Movie2Song'];
 for(const title of real){
  const link=page.locator(`.islands a[aria-label="Open ${title} project"]`);
  await expect(link).not.toHaveAttribute('target','_blank');expect((await link.boundingBox())?.width||44).toBeGreaterThanOrEqual(44);
 }
 const index=page.locator('#index-future-project-05');await expect(index).toHaveText('Design into Motion');if(info.project.name==='mobile')await page.locator('[data-mobile-project="4"]').tap();else await index.focus();
 await expect(page.locator('.tape-caption')).toContainText('INDEX / 05');
 const scope=info.project.name==='mobile'?page.locator('#project-preview'):page.locator('.island-2');
 await expect(scope).toContainText('Replaying robotic workflows to see what incomplete logs can verify.');await expect(scope.getByRole('link',{name:info.project.name==='mobile'?'View project':'Open Design into Motion project',exact:false})).toHaveAttribute('href','/projects/future-project-05');await expect(page).toHaveURL(/\/$/);
 if(info.project.name==='mobile'){
  await page.getByRole('button',{name:'Close Design into Motion',exact:true}).click();await page.locator('[data-mobile-project="4"]').tap();await expect(page.locator('#project-preview')).toContainText('Design into Motion');await expect(page.locator('#project-preview a')).toHaveAttribute('href','/projects/future-project-05');
  await page.locator('.mobile-constellation').screenshot({path:'artifacts/icon-slot-mobile-map.png'});
 }else{
  const link=page.getByRole('link',{name:'Open DesignRepair project',exact:true}).first();await link.hover();await expect(link.getByRole('tooltip')).toBeVisible();await link.click();await expect(page.getByRole('heading',{level:1})).toHaveText('DesignRepair');
 }
});
