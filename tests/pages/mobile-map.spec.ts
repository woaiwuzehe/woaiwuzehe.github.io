import {test,expect} from '@playwright/test';
test.use({video:{mode:'on',size:{width:430,height:900}}});
test('Mobile map, About, list, saved exploration and sticky contents',async({page,context},info)=>{
 test.skip(info.project.name!=='mobile');test.setTimeout(90000);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('./');
 const map=page.locator('.mobile-map-viewport'),world=page.locator('.mobile-map-world'),preview=page.locator('#project-preview');
 for(const width of [375,390,430]){
  await page.setViewportSize({width,height:844});await expect(page.locator('.sidebar')).not.toBeVisible();await expect(page.getByRole('button',{name:'Reset map',exact:true})).toHaveCount(0);
  const bounds=(await map.boundingBox())!;expect(bounds.y+bounds.height).toBeLessThanOrEqual(844);
  for(const node of await page.locator('.mobile-map-node').all()){const r=(await node.boundingBox())!;expect(r.width).toBeGreaterThanOrEqual(44);expect(r.height).toBeGreaterThanOrEqual(44);expect(r.x).toBeGreaterThanOrEqual(bounds.x);expect(r.x+r.width).toBeLessThanOrEqual(bounds.x+bounds.width);expect(r.y+r.height).toBeLessThanOrEqual(bounds.y+bounds.height);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:`artifacts/mobile-map-overview-${width}.png`});
 }
 await page.locator('.mobile-about-entry').click();await expect(page.getByRole('dialog',{name:'About',exact:true})).toContainText('The plan is now out of date.');await expect(page.getByRole('button',{name:'Contact me',exact:true})).toBeVisible();await page.goBack();await expect(page.getByRole('dialog')).toHaveCount(0);await expect(page.locator('.mobile-about-entry')).toBeFocused();
 await page.getByRole('button',{name:'List',exact:true}).click();await expect(page.locator('.mobile-project-list button')).toHaveCount(5);await page.getByRole('button',{name:'Preview Goal Mode',exact:true}).click();await expect(preview).toBeVisible();await preview.getByRole('link',{name:/View project/}).click();await expect(page.getByRole('heading',{level:1})).toHaveText('Goal Mode');await page.locator('.gm-terminal-steps').waitFor();
 await page.getByRole('button',{name:'Contents',exact:true}).click();const contents=page.locator('#project-contents');await expect(contents).toBeVisible();await expect(contents.locator('a')).toHaveCount(5);await contents.getByRole('link',{name:/How it works/}).click();await expect(contents).not.toBeVisible();
 await expect.poll(async()=>{const h=(await page.locator('#gm-architecture').boundingBox())!,nav=(await page.locator('.project-top').boundingBox())!;return h.y>=nav.y+nav.height;}).toBe(true);
 await page.evaluate(()=>scrollBy(0,400));expect((await page.locator('.project-top').boundingBox())!.y).toBe(0);await expect(page.locator('.section-fold-button')).toContainText('How it works');
 await page.getByRole('link',{name:/Back to Constellation/}).click();await expect(preview).toBeVisible();await expect(page.locator('.mobile-project-list')).toBeVisible();await page.keyboard.press('Escape');await expect(preview).not.toBeVisible();await page.getByRole('button',{name:'Map',exact:true}).click();
 const cdp=await context.newCDPSession(page),r=(await map.boundingBox())!,cx=r.x+r.width/2,cy=r.y+r.height/2;
 const send=(type:string,touchPoints:{x:number;y:number;id:number}[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints});
 await send('touchStart',[{x:cx-30,y:cy,id:1},{x:cx+30,y:cy,id:2}]);await send('touchMove',[{x:cx-60,y:cy,id:1},{x:cx+60,y:cy,id:2}]);await send('touchEnd',[]);await expect(world).toHaveAttribute('style',/scale\(2\)/);
 const before=await world.getAttribute('style');await send('touchStart',[{x:cx,y:cy,id:1}]);await send('touchMove',[{x:cx+45,y:cy+35,id:1}]);await send('touchEnd',[]);expect(await world.getAttribute('style')).not.toBe(before);await expect(preview).not.toBeVisible();
 const saved=await world.getAttribute('style');await page.locator('.map-zoom-options summary').click();await page.getByRole('button',{name:'Reset map',exact:true}).click();await expect(world).toHaveAttribute('style',/scale\(1\)/);
 await page.locator('[data-mobile-project="3"]').focus();await page.keyboard.press('Enter');await expect(preview).toContainText('Movie2Song');await page.keyboard.press('Escape');await expect(page.locator('[data-mobile-project="3"]')).toBeFocused();
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Zoom in',exact:true}).click();const zoomed=await world.getAttribute('style');expect(zoomed).not.toBe(saved);
 await page.locator('[data-mobile-project="3"]').focus();await page.keyboard.press('Enter');await preview.locator('a').click();await page.getByRole('link',{name:/Back to Constellation/}).click();await expect(world).toHaveAttribute('style',zoomed!);await expect(page.locator('[data-mobile-project="3"]')).toHaveClass(/selected/);await page.keyboard.press('Escape');
 await page.screenshot({path:'artifacts/mobile-map-return.png'});await page.getByRole('button',{name:'Reset map',exact:true}).click();await page.setViewportSize({width:740,height:390});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);const edge=(await map.boundingBox())!;for(const node of await page.locator('.mobile-map-node').all())expect((await node.boundingBox())!.y+(await node.boundingBox())!.height).toBeLessThanOrEqual(edge.y+edge.height);expect(errors).toEqual([]);
});
