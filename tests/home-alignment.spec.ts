import {test,expect} from '@playwright/test';
import {profile} from '../src/profile';
import {projects} from '../src/projects';

test('real portrait, shared top and footer tracks, compact index and clean window titles',async({page},info)=>{
  const sizes=info.project.name==='desktop'?[{width:1366,height:768},{width:1440,height:900},{width:1024,height:768}]:[{width:390,height:844},{width:320,height:700}];
  for(const size of sizes){
    await page.setViewportSize(size);await page.goto('/');await page.evaluate(()=>document.fonts.ready);
    const portrait=page.getByRole('img',{name:'Zeheng Wu',exact:true});
    await expect(portrait).toHaveAttribute('src',profile.avatar);
    await expect.poll(()=>portrait.evaluate((image:HTMLImageElement)=>image.complete&&image.naturalWidth>0&&image.naturalWidth===image.naturalHeight)).toBe(true);
    expect((await page.request.get(profile.avatar)).status()).toBe(200);
    await expect(page.locator('.avatar-placeholder')).toHaveCount(0);
    await expect(portrait).toHaveCSS('object-fit','contain');await expect(portrait).toHaveCSS('filter','none');await expect(portrait).toHaveCSS('box-shadow','none');await expect(portrait).toHaveCSS('border-top-width','0px');
    const image=(await portrait.boundingBox())!;expect(image.width).toBeGreaterThanOrEqual(120);expect(image.width).toBeLessThanOrEqual(150);expect(image.height).toBeCloseTo(image.width,0);
    const name=(await page.locator('.sidebar h1').boundingBox())!;
    const heading=(await page.locator('.profile-heading').boundingBox())!;
    const bio=(await page.locator('.personal-bio').first().boundingBox())!;expect(bio.y-heading.y-heading.height).toBeCloseTo(24,0);
    const table=(await page.locator('.project-index').boundingBox())!;expect(table.width).toBeLessThanOrEqual(400);
    const tape=(await page.locator('.punch-tape').boundingBox())!;expect(tape.y-table.y-table.height).toBeCloseTo(20,0);
    if(size.width>760){
      expect(Math.abs(name.y+name.height/2-image.y-image.height/2)).toBeLessThan(.5);
      expect(image.x-name.x-name.width).toBeGreaterThanOrEqual(24);
      expect(image.x+image.width).toBeCloseTo(table.x+table.width,0);
      const frame=(await page.locator('.map-frame').boundingBox())!;expect(Math.abs(image.y-frame.y)).toBeLessThan(.5);
      const toolbar=(await page.locator('.map-toolbar').boundingBox())!;expect(toolbar.y+toolbar.height).toBeLessThanOrEqual(frame.y);
      const left=(await page.locator('.sidebar-footer span').first().boundingBox())!;const right=(await page.locator('.map-footer span').first().boundingBox())!;
      expect(Math.abs(left.y+left.height-right.y-right.height)).toBeLessThan(.5);
    }else {expect(heading.y).toBeLessThan(40);expect(image.y).toBeGreaterThan(name.y+name.height);}
    await expect(page.locator('.file-number')).toHaveCount(0);
    await expect(page.locator('.window-bar')).toHaveText(projects.map(p=>p.title));
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath(`aligned-${size.width}.png`),fullPage:true});
  }
});
