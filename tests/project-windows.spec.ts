import { test, expect } from '@playwright/test';

test('permanent opaque windows, strong grid and solid dark halftone',async({page},testInfo)=>{
  const sizes=testInfo.project.name==='desktop'?[{width:1366,height:768},{width:1440,height:900}]:[{width:390,height:844},{width:320,height:700}];
  for(const size of sizes){
    await page.setViewportSize(size);await page.goto('/');
    await expect(page.locator('.project-window')).toHaveCount(5);
    await expect(page.locator('.project-label,.project-dossier,.dossier-slot,.project-plus')).toHaveCount(0);
    const frame=page.locator('.map-frame');
    await expect(frame).toHaveCSS('opacity','1');
    const grid=await frame.evaluate(e=>getComputedStyle(e).backgroundImage);
    expect(grid).toContain('rgb(236, 236, 232)');expect(grid).toContain('rgb(221, 221, 214)');
    for(const island of await page.locator('.island').all()){
      const window=island.locator('.project-window');await expect(window).toBeVisible();
      await expect(window).toHaveCSS('background-color','rgb(214, 214, 210)');
      const overflow=await window.evaluate(e=>[...e.querySelectorAll('.window-bar,.window-body p')].some(n=>n.scrollWidth>n.clientWidth||n.scrollHeight>n.clientHeight));
      expect(overflow).toBe(false);
      const lines=await window.locator('p').evaluate(e=>e.getBoundingClientRect().height/parseFloat(getComputedStyle(e).lineHeight));
      expect(lines).toBeLessThanOrEqual(2);
      await island.locator('.window-link').focus();
      await expect(window.locator('.window-bar')).toHaveCSS('background-color','rgb(213, 0, 101)');
      expect(await island.locator('.window-link').getAttribute('href')).toBe(await island.locator('.island-entry').getAttribute('href'));
      if(size.width>1150){
        const box=(await window.boundingBox())!;expect(box.width).toBeGreaterThanOrEqual(260);expect(box.width).toBeLessThanOrEqual(320);
        expect(box.y+box.height).toBeLessThan(size.height);
        const note=(await page.locator('.drawing-note').boundingBox())!;
        expect(box.y+box.height).toBeLessThanOrEqual(note.y);
      }
    }
    const canvas=page.locator('.halftone-terrain');await expect(canvas).toHaveAttribute('data-ready','true');
    const color=await canvas.evaluate((c:HTMLCanvasElement)=>{const d=c.getContext('2d')!.getImageData(0,0,c.width,c.height).data;for(let i=0;i<d.length;i+=4)if(d[i+3])return [...d.slice(i,i+4)];return [];});
    expect(color).toEqual([37,37,37,255]);
    await page.mouse.move(0,0);await page.locator('.motion-toggle').focus();
    await page.screenshot({path:testInfo.outputPath(`windows-${size.width}.png`),fullPage:true});
  }
});
