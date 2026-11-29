import { test, expect } from '@playwright/test';
import { writeFile } from 'node:fs/promises';

test('poster hierarchy at desktop sizes and quarter-size composition', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop');
  for (const viewport of [{width:1366,height:768},{width:1440,height:900}]) {
    await page.setViewportSize(viewport);
    await page.goto('/');
    await expect(page.locator('.halftone-terrain')).toHaveAttribute('data-ready','true');
    const geometry = await page.locator('.sidebar,.intro,.project-index,.punch-tape,.map,.map-frame,.islands,.atlas-footer').evaluateAll(nodes => nodes.map(n => ({name:n.className,y:n.getBoundingClientRect().y,h:n.getBoundingClientRect().height})));
    await testInfo.attach(`geometry-${viewport.width}`,{body:JSON.stringify(geometry),contentType:'application/json'});
    await expect(page.locator('.map-title h2')).toHaveCSS('font-size','52px');
    for (const label of await page.locator('.project-window').all()) {
      const b=(await label.boundingBox())!;
      expect(b.y+b.height).toBeLessThan(viewport.height);
    }
    const screenshot = await page.screenshot({path:testInfo.outputPath(`poster-${viewport.width}.png`)});
    const thumbnail = await page.evaluate(async data => {
      const image = new Image(); image.src=data; await image.decode();
      const canvas=document.createElement('canvas');canvas.width=Math.round(image.width/4);canvas.height=Math.round(image.height/4);
      canvas.getContext('2d')!.drawImage(image,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/png').split(',')[1];
    },`data:image/png;base64,${screenshot.toString('base64')}`);
    await writeFile(testInfo.outputPath(`poster-${viewport.width}-25percent.png`),Buffer.from(thumbnail,'base64'));
  }
});
