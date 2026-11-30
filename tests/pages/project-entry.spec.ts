import {test,expect} from '@playwright/test';
import {projectSlots} from '../../src/projects';
const slugs=['project-01','project-02','project-05','project-04','future-project-05'];
test('Shared project source placement, readable contents and results anchor',async({page},info)=>{
 for(const width of info.project.name==='desktop'?[1440,1600]:[768,390])for(const slug of slugs){
  await page.setViewportSize({width,height:1000});await page.goto(`./projects/${slug}/`);await page.evaluate(()=>document.fonts.ready);
  await expect(page.getByText('ON THIS PAGE',{exact:true})).toHaveCount(0);
  const source=page.locator('.project-source-link');
  const repository=projectSlots.find(p=>p.slug===slug)?.sourceUrl;
  if(repository){
   await expect(source).toHaveCount(1);await expect(source).toHaveAttribute('href',repository);await expect(source).toHaveAttribute('target','_blank');await expect(source).toHaveAttribute('rel','noopener noreferrer');
   const h=(await page.locator('.project-opening h1').boundingBox())!,s=(await source.boundingBox())!,sub=(await page.locator('.project-opening>p:last-of-type').boundingBox())!,image=(await page.locator('.project-concept').boundingBox())!,header=(await page.locator('.project-opening').boundingBox())!;
   if(width>760){expect(s.x+s.width).toBeCloseTo(header.x+header.width,0);expect(s.y).toBeLessThan(h.y+h.height);expect(s.y+s.height).toBeGreaterThan(h.y);}else{expect(s.y).toBeGreaterThanOrEqual(sub.y+sub.height);expect(s.x).toBeCloseTo(header.x,0);expect(s.y+s.height).toBeLessThanOrEqual(image.y);}
   if(slug==='project-04'){const jump=page.getByRole('link',{name:'See results ↓'});await expect(jump).toHaveAttribute('href','#collected-results');
   const j=(await jump.boundingBox())!,intro=(await page.locator('.movie-deck').boundingBox())!,demo=(await page.locator('.movie-explorer').boundingBox())!;expect(j.y).toBeGreaterThanOrEqual(intro.y+intro.height);expect(j.y+j.height).toBeLessThanOrEqual(demo.y);
   await jump.click();await expect(page.locator('.human-dot')).toHaveCount(19);await expect(page.locator('#judgments-title')).toBeFocused();expect((await page.locator('#collected-results').boundingBox())!.y).toBeGreaterThanOrEqual(30);
   }await page.goto(`./projects/${slug}/`);await page.screenshot({path:`artifacts/entry-${width}.png`});
  }else await expect(source).toHaveCount(0);
  if(width>=1600&&!slug.startsWith('future')){const rail=page.locator('.project-section-sticky');await expect(rail.locator('nav')).toHaveAttribute('aria-label','Project sections');expect((await rail.boundingBox())!.y).toBeCloseTo((await page.locator('.project-top-rule').boundingBox())!.y,0);}
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 }
});
