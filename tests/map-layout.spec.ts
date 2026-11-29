import {test,expect} from '@playwright/test';
for(const viewport of [{width:1366,height:768},{width:1440,height:900},{width:1366,height:600}]){
  test(`five complete asymmetric units at ${viewport.width}x${viewport.height}`,async({page},info)=>{
    test.skip(info.project.name!=='desktop');await page.setViewportSize(viewport);await page.goto('/');await page.evaluate(()=>document.fonts.ready);
    const frame=(await page.locator('.map-frame').boundingBox())!;const title=(await page.locator('.map-title').boundingBox())!;
    const boxes=[];
    for(const unit of await page.locator('.island').all()){
      const b=(await unit.boundingBox())!;boxes.push(b);
      expect(b.y).toBeGreaterThanOrEqual(title.y+title.height);
      expect(b.x).toBeGreaterThanOrEqual(frame.x);expect(b.x+b.width+3).toBeLessThanOrEqual(frame.x+frame.width);
      expect(b.y+b.height+3).toBeLessThanOrEqual(frame.y+frame.height);
      if(viewport.height>=768)expect(b.y+b.height+3).toBeLessThan(viewport.height);
      const illustration=(await unit.locator('.illustration-region').boundingBox())!;const window=(await unit.locator('.project-window').boundingBox())!;
      expect(illustration.y+illustration.height).toBeLessThanOrEqual(window.y+1);
    }
    expect(boxes).toHaveLength(5);
    for(let i=0;i<boxes.length;i++)for(let j=i+1;j<boxes.length;j++){
      const a=boxes[i],b=boxes[j];expect(a.x+a.width+3<=b.x||b.x+b.width+3<=a.x||a.y+a.height+3<=b.y||b.y+b.height+3<=a.y).toBe(true);
    }
    expect(boxes[1].y-boxes[0].y).toBeGreaterThan(30);
    expect(boxes[2].y).not.toBe(boxes[0].y);
    expect(boxes[3].x).not.toBe(boxes[0].x);
    const left=(await page.locator('.sidebar-footer span').first().boundingBox())!;const right=(await page.locator('.map-footer span').first().boundingBox())!;
    expect(Math.abs(left.y+left.height-right.y-right.height)).toBeLessThan(.5);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:info.outputPath('five-projects-map.png'),fullPage:true});
  });
}
