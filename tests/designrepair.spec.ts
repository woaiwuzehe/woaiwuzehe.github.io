import {test,expect} from '@playwright/test';
test('DesignRepair entry, four real cases, source labels, formats and responsive layout',async({page},info)=>{
  await page.goto('/');
  await expect(page.locator('#index-project-01')).toHaveText('DesignRepair');
  await expect(page.locator('#index-project-04')).toHaveText('Movie2Song');
  await expect(page.locator('#index-project-05')).toHaveText('Little Orbits');
  await expect(page.locator('.island-0 .window-link')).toHaveAttribute('href','/projects/project-01');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:`artifacts/designrepair-home-${info.project.name}.png`,fullPage:true});
  await page.locator('#index-project-01').click();
  await expect(page).toHaveTitle('DesignRepair — Zeheng Wu');
  await expect(page.getByRole('heading',{level:1})).toHaveText('DesignRepair');
  for(const [label,kind] of [['Alignment','Saved model output'],['Edge spacing','Reference solution'],['Overlap repair','Saved model output'],['Compound edit','Reference solution']]){
    await page.getByRole('group',{name:'Select an editing case'}).getByRole('button',{name:label,exact:true}).click();
    await expect(page.locator('.dr-source')).toContainText(kind);
    await expect.poll(()=>page.locator('.dr-previews img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).naturalWidth>0))).toBe(true);
    await page.getByText('Actual operation JSON & provenance',{exact:true}).click();
    await expect(page.locator('.dr-case-content pre')).toContainText('operations');
    await page.getByRole('button',{name:'Rendered PNG',exact:true}).click();
    await expect.poll(()=>page.locator('.dr-previews img').evaluateAll(imgs=>imgs.every(i=>(i as HTMLImageElement).naturalWidth>0))).toBe(true);
    await expect(page.locator('.dr-previews img').first()).toHaveAttribute('src',/\.png$/);
    await page.getByRole('button',{name:'SVG',exact:true}).click();
  }
  await page.getByRole('group',{name:'Select an editing case'}).getByRole('button',{name:'Alignment',exact:true}).click();
  await page.getByRole('button',{name:'Rendered PNG',exact:true}).focus();await page.keyboard.press('Enter');
  await expect(page.getByRole('button',{name:'Rendered PNG',exact:true})).toHaveAttribute('aria-pressed','true');
  await page.getByText('Engineering smoke test · NF4 · 6 developer cases',{exact:true}).click();
  await expect(page.getByRole('region',{name:'NF4 smoke results'})).toContainText('4/6');
  await expect(page.locator('.dr-progress')).toContainText('125 optimizer steps');
  for(const width of [1440,1024,390,375,320]){
    await page.setViewportSize({width,height:900});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    const columns=await page.locator('.dr-previews').evaluate(el=>getComputedStyle(el).gridTemplateColumns.split(' ').length);
    expect(columns).toBe(width<=760?1:2);
    expect(await page.locator('.dr-case-window').evaluate(el=>el.getBoundingClientRect().width/el.parentElement!.getBoundingClientRect().width)).toBeGreaterThan(.95);
  }
  await page.setViewportSize({width:info.project.name==='desktop'?1440:390,height:900});
  await page.locator('.dr-hero').scrollIntoViewIfNeeded();
  await page.screenshot({path:`artifacts/designrepair-${info.project.name}-full.png`,fullPage:true});
  await page.emulateMedia({reducedMotion:'reduce'});expect(await page.evaluate(()=>document.getAnimations().filter(a=>a.playState==='running').length)).toBe(0);
  await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText('DesignRepair');
  await page.getByRole('link',{name:'← Back to Constellation'}).click();
  if(await page.locator('.motion-toggle').getAttribute('aria-pressed')==='true')await page.locator('.motion-toggle').click();
  await expect(page.locator('.atlas')).toHaveClass(/motion-paused/);
});
