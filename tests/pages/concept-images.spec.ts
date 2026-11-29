import {test,expect} from '@playwright/test';
test('Concept collages use the original full frame and deployment base',async({page},info)=>{
 for(const [number,name] of [['01','designrepair'],['02','goalmode'],['04','movie2song'],['05','littleorbits']]){
  await page.goto(`./projects/project-${number}/`);
  const figure=page.locator('.project-concept'),image=figure.locator('img');
  await expect(figure).toHaveCount(1);await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src',new RegExp(`/images/projects/${name}-concept.jpg$`));
  await expect(image).toHaveAttribute('width','2400');await expect(image).toHaveAttribute('height','1350');
  await expect(image).toHaveJSProperty('naturalWidth',2400);await expect(image).toHaveJSProperty('naturalHeight',1350);
  await expect(figure.locator('figcaption')).toHaveText('Concept collage');
  const r=await image.boundingBox();expect(r!.width/r!.height).toBeCloseTo(2400/1350,2);
  expect(await image.evaluate(e=>getComputedStyle(e).filter)).toBe('none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const header=await page.locator('.project-opening').boundingBox();expect(r!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
  expect(await page.locator('.project-opening').evaluate(e=>e.nextElementSibling?.classList.contains('project-concept'))).toBe(true);
  const prose=await page.locator(number==='04'?'.results-entry':'.project-introduction').boundingBox();
  expect(prose!.y).toBeGreaterThanOrEqual((await figure.boundingBox())!.y+(await figure.boundingBox())!.height);
  const contents=(await page.locator('.section-fold-button').boundingBox())!;expect(contents.y+contents.height).toBeLessThanOrEqual(header!.y);
  await page.screenshot({path:`artifacts/${name}-concept-${info.project.name}.png`,fullPage:true});
  await figure.screenshot({path:`artifacts/${name}-concept-frame-${info.project.name}.png`});
  const original=page.viewportSize()!;
  for(const width of info.project.name==='desktop'?[1440,1280,1024]:[768,390]){
   await page.setViewportSize({width,height:1000});
   const bounds=(await image.boundingBox())!;expect(bounds.width/bounds.height).toBeCloseTo(2400/1350,2);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const h=(await page.locator('.project-opening').boundingBox())!,f=(await figure.boundingBox())!,body=(await page.locator(number==='04'?'.results-entry':'.project-introduction').boundingBox())!;
   expect(f.y).toBeGreaterThanOrEqual(h.y+h.height);expect(body.y).toBeGreaterThanOrEqual(f.y+f.height);
  }
  await page.setViewportSize(original);
 }
 for(const number of ['03']){
  await page.goto(`./projects/project-${number}/`);await expect(page.locator('.project-concept')).toHaveCount(0);
 }
});
