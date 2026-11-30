import {test,expect} from '@playwright/test';
test.use({video:{mode:'on',size:{width:430,height:900}}});
test('Mobile constellation overview, touch exploration, selection and reset',async({page,context},info)=>{
 test.skip(info.project.name!=='mobile');
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./');
 const map=page.locator('.mobile-map-viewport'),world=page.locator('.mobile-map-world'),infoPanel=page.locator('.mobile-map-info');
 for(const width of [360,390,430]){
  await page.setViewportSize({width,height:844});await map.scrollIntoViewIfNeeded();
  await expect(infoPanel).toHaveCount(0);await expect(page.locator('.mobile-map-node')).toHaveCount(4);
  const bounds=await map.boundingBox();
  for(const node of await page.locator('.mobile-map-node').all()){
   const r=await node.boundingBox();expect(r!.width).toBeGreaterThanOrEqual(44);expect(r!.height).toBeGreaterThanOrEqual(44);
   expect(r!.x).toBeGreaterThanOrEqual(bounds!.x);expect(r!.x+r!.width).toBeLessThanOrEqual(bounds!.x+bounds!.width);
   expect(r!.y).toBeGreaterThanOrEqual(bounds!.y);expect(r!.y+r!.height).toBeLessThanOrEqual(bounds!.y+bounds!.height);
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.locator('.mobile-constellation').screenshot({path:`artifacts/mobile-constellation-${width}.png`});
 }
 await page.locator('[data-mobile-project="3"]').tap();await expect(infoPanel).toContainText('Movie2Song');
 await expect(infoPanel.locator('a')).toHaveAttribute('href',/projects\/project-04$/);
 await expect(page.locator('#index-project-04')).toHaveClass(/highlight/);
 await page.locator('.mobile-constellation').screenshot({path:'artifacts/mobile-constellation-selected.png'});
 await page.getByRole('button',{name:'Close project information'}).click();await expect(infoPanel).toHaveCount(0);
 const routes=['project-01','project-02','project-05','project-04'];
 for(let i=0;i<routes.length;i++){
  await page.locator(`[data-mobile-project="${i}"]`).tap();
  await expect(infoPanel.locator('a')).toHaveAttribute('href',new RegExp(`projects/${routes[i]}$`));
  await page.getByRole('button',{name:'Close project information'}).click();
 }
 // Real Chromium touch events: pinch first, then pan. Neither gesture selects a node.
 const cdp=await context.newCDPSession(page);const r=(await map.boundingBox())!;
 const cx=r.x+r.width/2,cy=r.y+r.height/2;
 const send=(type:string,points:{x:number;y:number;id:number}[])=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:points});
 await send('touchStart',[{x:cx-30,y:cy,id:1},{x:cx+30,y:cy,id:2}]);
 await send('touchMove',[{x:cx-60,y:cy,id:1},{x:cx+60,y:cy,id:2}]);await send('touchEnd',[]);
 await expect(page.locator('.mobile-map-controls')).toContainText('200%');
 const before=await world.getAttribute('style');
 await send('touchStart',[{x:cx,y:cy,id:1}]);await send('touchMove',[{x:cx+45,y:cy+35,id:1}]);await send('touchEnd',[]);
 expect(await world.getAttribute('style')).not.toBe(before);await expect(infoPanel).toHaveCount(0);
 await page.getByRole('button',{name:'Overview / Reset'}).click();await expect(page.locator('.mobile-map-controls')).toContainText('100%');
 await page.locator('[data-mobile-project="1"]').focus();await page.keyboard.press('Enter');await expect(infoPanel).toContainText('Goal Mode');
 await page.getByRole('button',{name:'Close project information'}).click();await expect(page.locator('[data-mobile-project="1"]')).toBeFocused();
 await page.emulateMedia({reducedMotion:'reduce'});await page.getByRole('button',{name:'Zoom in',exact:true}).click();await expect(page.locator('.mobile-map-controls')).toContainText('135%');
 await page.getByRole('button',{name:'Overview / Reset'}).click();
 await page.locator('[data-mobile-project="3"]').tap();await infoPanel.locator('a').click();await expect(page.getByRole('heading',{level:1})).toHaveText('Movie2Song');
 await page.getByRole('link',{name:'Back to Constellation',exact:false}).first().click();await expect(map).toBeVisible();
 await page.setViewportSize({width:740,height:390});await map.scrollIntoViewIfNeeded();await page.locator('.mobile-constellation').screenshot({path:'artifacts/mobile-constellation-landscape.png'});
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);expect(errors).toEqual([]);
});
