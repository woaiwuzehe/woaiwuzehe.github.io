import {test,expect} from '@playwright/test';
test('Concept collages use the original full frame and deployment base',async({page},info)=>{
 for(const [number,name] of [['01','designrepair'],['04','movie2song'],['05','littleorbits']]){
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
  const header=await page.locator(number==='01'?'.dr-hero':number==='05'?'.lo-hero':'.results-entry').boundingBox();expect(r!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
  await page.screenshot({path:`artifacts/${name}-concept-${info.project.name}.png`,fullPage:true});
  await figure.screenshot({path:`artifacts/${name}-concept-frame-${info.project.name}.png`});
 }
 for(const number of ['02','03']){
  await page.goto(`./projects/project-${number}/`);await expect(page.locator('.project-concept')).toHaveCount(0);
 }
});
