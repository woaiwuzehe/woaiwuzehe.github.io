import { test, expect } from '@playwright/test';

test('local terminal font, beveled windows, non-overlapping composition and working buttons',async({page},testInfo)=>{
  const sizes=testInfo.project.name==='desktop'?[{width:1366,height:768},{width:1440,height:900},{width:1024,height:768}]:[{width:390,height:844},{width:320,height:700}];
  for(const size of sizes){
    await page.setViewportSize(size);await page.goto('/');await page.evaluate(()=>document.fonts.ready);
    expect(await page.evaluate(()=>document.fonts.check('16px "Archive Terminal"'))).toBe(true);
    await expect(page.locator('.window-body p').first()).toHaveCSS('font-family','"Archive Terminal", monospace');
    const rectangles=[];
    for(const unit of await page.locator('.island').all()){
      const box=(await unit.boundingBox())!;const window=unit.locator('.project-window');const w=(await window.boundingBox())!;
      rectangles.push({x:Math.min(box.x,w.x),y:box.y,right:Math.max(box.x+box.width,w.x+w.width+3),bottom:Math.max(box.y+box.height,w.y+w.height+3)});
      await expect(window.locator('.file-icon')).toBeVisible();
      expect(await window.evaluate(e=>getComputedStyle(e).boxShadow)).toContain('3px 3px 0px');
      expect(await window.locator('.window-bar').evaluate(e=>e.scrollHeight>e.clientHeight||e.scrollWidth>e.clientWidth)).toBe(false);
      if(size.width>=1151)expect(w.y+w.height+3).toBeLessThan(size.height);
    }
    for(let a=0;a<rectangles.length;a++)for(let b=a+1;b<rectangles.length;b++){
      const x=rectangles[a],y=rectangles[b];expect(x.right<=y.x||y.right<=x.x||x.bottom<=y.y||y.bottom<=x.y).toBe(true);
    }
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:testInfo.outputPath(`workstation-${size.width}.png`),fullPage:true});
  }
  const button=page.locator('.window-link').first();await button.scrollIntoViewIfNeeded();await button.hover();await page.mouse.down();
  await expect(button).toHaveCSS('transform','matrix(1, 0, 0, 1, 1, 1)');await page.mouse.up();
  await expect(page).toHaveURL('/projects/project-01');
});
