import {test,expect} from '@playwright/test';
test('Vicky remains consistent in initial demo, interaction, reset and restored state',async({page},info)=>{
 await page.goto('./projects/project-05/');const demo=page.locator('.lo-demo-screen');
 const friend=demo.getByRole('button',{name:'View Vicky’s latest update',exact:true});
 await expect(demo.locator('.shared-sky-name')).toHaveText(['You','Vicky']);await expect(demo.getByLabel('Vicky’s fictional planet',{exact:true})).toBeVisible();
 await friend.click();await expect(demo.getByRole('dialog')).toContainText('Vicky’s latest update');await page.keyboard.press('Escape');
 await demo.getByRole('button',{name:'Update my planet',exact:true}).click();await demo.getByRole('combobox',{name:'Your update',exact:true}).selectOption('rest');await demo.getByRole('button',{name:'Preview my planet',exact:true}).click();await demo.getByRole('button',{name:'Publish',exact:true}).click();
 await expect(friend).toBeVisible();await demo.getByRole('button',{name:'Send a satellite',exact:true}).click();await expect(demo.getByRole('button',{name:'Satellite sent',exact:true})).toHaveAttribute('aria-disabled','true');
 await page.getByRole('button',{name:'Reset demo',exact:true}).click();await expect(demo.locator('.shared-sky-name')).toHaveText(['You','Vicky']);await expect(demo.getByRole('button',{name:'Send a satellite',exact:true})).toBeVisible();
 await page.reload();await friend.click();await expect(demo.getByRole('heading',{name:'Vicky’s latest update',exact:true})).toBeVisible();await expect(demo).not.toContainText('Robin');
 expect(await demo.locator('[aria-label*="Robin"]').count()).toBe(0);await page.keyboard.press('Escape');
 await page.locator('.lo-demo-phone').screenshot({path:`artifacts/vicky-demo-${info.project.name}.png`});
});
