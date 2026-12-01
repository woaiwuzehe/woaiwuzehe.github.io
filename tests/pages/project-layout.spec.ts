import {test,expect} from '@playwright/test';
test('Little Orbits rows and shared directory baseline remain separate',async({page},info)=>{
 test.setTimeout(60000);
 for(const width of info.project.name==='desktop'?[1440,1280,1024]:[768,390]){
  await page.setViewportSize({width,height:1000});await page.goto('./projects/project-05/');await page.locator('.project-concept img').waitFor();await page.evaluate(()=>document.fonts.ready);
  const r=await page.locator('.lo-hero,.lo-meta,.project-concept,.lo-demo-layout,.lo-demo-guide,.lo-demo-phone,.lo-section').evaluateAll(es=>es.map(e=>{const r=e.getBoundingClientRect();return {className:e.className,top:r.top,bottom:r.bottom,left:r.left,right:r.right,width:r.width};}));
  const by=(name:string)=>r.find(e=>e.className.split(' ').includes(name))!;
  expect(by('project-concept').top).toBeGreaterThanOrEqual(by('lo-hero').bottom);
  expect(by('lo-meta').top).toBeGreaterThanOrEqual(by('project-concept').bottom);
  expect(by('lo-demo-layout').top).toBeGreaterThanOrEqual(by('lo-meta').bottom);
  expect(by('lo-demo-phone').top).toBeGreaterThanOrEqual(by('lo-demo-layout').top);
  expect(by('lo-demo-phone').right).toBeLessThanOrEqual(by('lo-demo-layout').right+1);
  expect(by('lo-demo-phone').width).toBeLessThanOrEqual(400);
  if(width>900)expect(by('lo-demo-guide').right).toBeLessThan(by('lo-demo-phone').left);else expect(by('lo-demo-phone').top).toBeGreaterThanOrEqual(by('lo-demo-guide').bottom);
  expect(by('lo-section').top).toBeGreaterThanOrEqual(by('lo-demo-layout').bottom);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  if(width===1440||width===390)await page.screenshot({path:`artifacts/littleorbits-fixed-${width}.png`,fullPage:true});
 }
 if(info.project.name==='desktop')for(const width of [1600,1920])for(const number of ['01','02','04','05']){
  await page.setViewportSize({width,height:1080});await page.goto(`./projects/project-${number}/`);await page.locator('.project-section-rail a').first().waitFor();
  const rule=(await page.locator('.project-top-rule').boundingBox())!,rail=(await page.locator('.project-section-sticky').boundingBox())!,main=(await page.locator('main').boundingBox())!;
  expect(Math.abs(rule.y-rail.y)).toBeLessThan(1);
  const expected=number==='01'?1180:Math.min(width,number==='04'?1400:1440)-2*Math.min(100,width*.06);
  expect(Math.abs(main.width-expected)).toBeLessThan(1);expect(rail.x).toBeGreaterThanOrEqual(0);
  await page.locator('.project-section-rail a').nth(2).click();await expect(page.locator('.project-section-rail a').nth(2)).toHaveAttribute('aria-current','location');
  expect((await page.locator('.project-section-sticky').boundingBox())!.y).toBeCloseTo((await page.locator('.project-top').boundingBox())!.height,0);
  if(width===1920&&number==='05'){
   await page.goto('./projects/project-05/');await page.locator('.project-section-rail a').first().waitFor();await page.screenshot({path:'artifacts/littleorbits-fixed-wide-opening.png'});
  }
 }
});
