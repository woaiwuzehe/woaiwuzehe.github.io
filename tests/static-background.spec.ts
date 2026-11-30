import {test,expect} from '@playwright/test';

test('white surfaces, monochrome edge terrain and static central whitespace',async({page},info)=>{
  await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  const canvas=page.locator(info.project.name==='mobile'?'.mobile-map-world .halftone-terrain':'.map-frame .halftone-terrain');await canvas.scrollIntoViewIfNeeded();await expect(canvas).toHaveAttribute('data-ready','true');
  for(const selector of ['body','.sidebar','.map-toolbar','.map-frame'])await expect(page.locator(selector)).toHaveCSS('background-color','rgb(255, 255, 255)');
  const pixels=await canvas.evaluate((c:HTMLCanvasElement)=>{
    const d=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;const colors=new Set<string>();let center=0,upper=0,lower=0;
    for(let y=0;y<c.height;y++)for(let x=0;x<c.width;x++){
      const i=(y*c.width+x)*4;if(!d[i+3])continue;colors.add([...d.slice(i,i+4)].join(','));
      const u=x/c.width,v=y/c.height;if(u>.35&&u<.65&&v>.3&&v<.7)center++;
      if(u>.6&&v<.5)upper++;if(u<.4&&v>.6)lower++;
    }
    return {colors:[...colors],center,upper,lower};
  });
  expect(pixels.colors).toEqual(['37,37,37,255']);expect(pixels.center).toBe(0);expect(pixels.upper).toBeGreaterThan(100);expect(pixels.lower).toBeGreaterThan(100);
  const first=await canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL());
  await page.waitForTimeout(900);expect(await canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).toBe(first);
  await page.getByRole('button',{name:'Pause motion',exact:true}).click();await page.waitForTimeout(300);
  expect(await canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).toBe(first);
  await page.getByRole('button',{name:'Enable motion',exact:true}).click();await page.emulateMedia({reducedMotion:'reduce'});await page.waitForTimeout(300);
  expect(await canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).toBe(first);
  await page.screenshot({path:info.outputPath('monochrome-background.png'),fullPage:true});
});
