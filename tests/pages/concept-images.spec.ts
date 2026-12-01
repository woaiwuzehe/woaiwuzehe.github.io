import {test,expect} from '@playwright/test';
import {projectSlots} from '../../src/projects';
test('Concept collages use the original full frame and deployment base',async({page},info)=>{
 for(const project of projectSlots){
  const imageData=project.conceptImage!,number=project.slug.slice(-2),name=imageData.src.split('/').pop()!.replace('-concept.jpg','');
  await page.goto(`./projects/${project.slug}/`);await page.reload();
  const figure=page.locator('.project-concept'),image=figure.locator('img');
  await expect(figure).toHaveCount(1);await expect(image).toBeVisible();
  await expect(image).toHaveAttribute('src',new RegExp(`/images/projects/${name}-concept.jpg$`));
  await expect(image).toHaveAttribute('width','2400');await expect(image).toHaveAttribute('height',String(imageData.height));
  await expect(image).toHaveJSProperty('naturalWidth',2400);await expect(image).toHaveJSProperty('naturalHeight',imageData.height);
  const caption=figure.locator('figcaption');
  await expect(caption).toHaveText(Array.isArray(imageData.caption)?imageData.caption.map(part=>part.text).join(''):imageData.caption!);
  await expect(caption).not.toContainText('Concept collage');
  expect(await caption.evaluate(e=>getComputedStyle(e).fontSize)).toBe('13px');
  for(const part of Array.isArray(imageData.caption)?imageData.caption:[]){if(part.href){const link=caption.getByRole('link',{name:part.text,exact:true});await expect(link).toHaveAttribute('href',part.href);await expect(link).toHaveAttribute('rel','noopener noreferrer');}}
  if(project.placeholder){await expect(page.locator('.concept-project-device [data-device="design-into-motion"]')).toHaveCount(1);await expect(page.locator('.previous-project,.next-project,.project-introduction,.project-meta')).toHaveCount(0);}
  const r=await image.boundingBox();expect(r!.width/r!.height).toBeCloseTo(2400/imageData.height,2);
  expect(await image.evaluate(e=>getComputedStyle(e).filter)).toBe('none');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  const header=await page.locator('.project-opening').boundingBox();expect(r!.y).toBeGreaterThanOrEqual(header!.y+header!.height);
  if(project.slug==='future-project-05'){await expect(page.locator('.dim-lead')).toContainText('Replay a run');expect((await page.locator('.dim-lead').boundingBox())!.y).toBeLessThan(r!.y);}
  else expect(await page.locator('.project-opening').evaluate(e=>e.nextElementSibling?.classList.contains('project-concept'))).toBe(true);
  const prose=await page.locator(project.placeholder?'.concept-project-device':number==='04'?'.results-entry':'.project-introduction').boundingBox();
  expect(prose!.y).toBeGreaterThanOrEqual((await figure.boundingBox())!.y+(await figure.boundingBox())!.height);
  if(!project.placeholder&&await page.locator('.section-fold-button').isVisible()){const contents=(await page.locator('.section-fold-button').boundingBox())!,nav=(await page.locator('.project-top').boundingBox())!;expect(contents.y).toBeGreaterThanOrEqual(nav.y);expect(contents.y+contents.height).toBeLessThanOrEqual(nav.y+nav.height);}
  await page.screenshot({path:`artifacts/${name}-concept-${info.project.name}.png`,fullPage:true});
  await figure.screenshot({path:`artifacts/${name}-concept-frame-${info.project.name}.png`});
  const original=page.viewportSize()!;
  for(const width of info.project.name==='desktop'?[1440,1280,1024]:[768,390]){
   await page.setViewportSize({width,height:1000});
   const bounds=(await image.boundingBox())!;expect(bounds.width/bounds.height).toBeCloseTo(2400/imageData.height,2);
   expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
   const h=(await page.locator('.project-opening').boundingBox())!,f=(await figure.boundingBox())!,body=(await page.locator(project.placeholder?'.concept-project-device':number==='04'?'.results-entry':'.project-introduction').boundingBox())!;
   expect(f.y).toBeGreaterThanOrEqual(h.y+h.height);expect(body.y).toBeGreaterThanOrEqual(f.y+f.height);
  }
  await page.setViewportSize(original);
 }
 for(const number of ['03']){
  await page.goto(`./projects/project-${number}/`);await expect(page.locator('.project-concept')).toHaveCount(0);
 }
});
