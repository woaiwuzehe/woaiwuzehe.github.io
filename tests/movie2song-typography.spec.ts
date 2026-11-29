import {test,expect} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import postcss from 'postcss';
test('computed type roles, unchanged images, scoped styles, zoom and print tables',async({page},info)=>{
  const before=await readFile('artifacts/movie2song-typography-before.json','utf8').then(JSON.parse).catch(()=>null);
  await page.goto('/projects/project-04');await page.getByRole('button',{name:'Skip to results ↓'}).click();await page.evaluate(()=>document.fonts.ready);
  const audit:Record<string,unknown>={};
  async function role(selector:string,size:number,family:string,weight?:string){
    const values=await page.locator(selector).evaluateAll(es=>es.map(e=>{const c=getComputedStyle(e);return {size:parseFloat(c.fontSize),family:c.fontFamily,weight:c.fontWeight,line:c.lineHeight};}));
    expect(values.length,selector).toBeGreaterThan(0);
    for(const value of values){expect(value.size,selector).toBe(size);expect(value.family,selector).toContain(family);if(weight)expect(value.weight,selector).toBe(weight);}
    audit[selector]=values;
  }
  for(const width of [1440,1024,390,375]){
    await page.setViewportSize({width,height:900});
    await role('.movie-hero h1',width<=650?40:64,'Arial','400');
    await role('.project-summary',width<=650?20:24,'Georgia','400');
    await role('.relationship-module h2,.results-section-header h2,.project-note h3',width<=650?28:32,'Georgia','400');
    await role('.scene-content h3,.storyboards h3,.human-panel h3,.flow-panel>h3,.model-note>h4,.model-notes h3,.under-the-hood h2',20,'Arial','600');
    await role('.movie-deck,.scene-description,.project-note p,.result-finding,.model-result-rows p',16,'Arial','400');
    await role('.vote-label,.flow-state-labels',16,'Arial','400');
    await role('.vote-label strong,.vote-dimension h4',16,'Arial','600');
    await role('.cohort-stats,.model-mark,.vote-dimension h4>span,.model-run-meta time,.results-legend,.flow-legend',14,'Arial','400');
    await role('.movie-kicker,.chart-scene-number,.question-progress',12,'Archive Terminal','400');
    await role('summary',16,'Arial','400');
    const frames=await page.locator('.scene-content .scene-image-frame,.storyboards .scene-image-frame').evaluateAll(es=>es.map(e=>({width:e.getBoundingClientRect().width,height:e.getBoundingClientRect().height})));
    if(before)for(let i=0;i<frames.length;i++){expect(frames[i].width).toBeCloseTo(before[width][i].width,1);expect(frames[i].height).toBeCloseTo(before[width][i].height,1);}
    for(const color of await page.locator('.human-panel,.flow-panel').evaluateAll(es=>es.map(e=>getComputedStyle(e).backgroundColor)))expect(color).toBe('rgb(242, 241, 236)');
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    if(width===(info.project.name==='desktop'?1440:390)){
      await page.locator('.relationship-module').screenshot({path:`artifacts/movie2song-type-${info.project.name}-intro.png`});
      await page.locator('.results-main').screenshot({path:`artifacts/movie2song-type-${info.project.name}-results.png`});
      await page.screenshot({path:`artifacts/movie2song-type-${info.project.name}-full.png`,fullPage:true});
    }
  }
  await page.locator('.implementation-details>summary').click();await role('.implementation-excerpt pre,.implementation-excerpt code',14,'Consolas','400');
  for(const summary of await page.locator('.results-data-table>summary').all())await summary.click();
  await expect(page.locator('.results-data-table table').first()).toHaveCSS('font-size','16px');
  await expect(page.locator('.results-data-table thead th').first()).toHaveCSS('white-space','nowrap');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  // 200% desktop-equivalent layout: half the CSS viewport, double device scale.
  if(info.project.name==='desktop'){
    const session=await page.context().newCDPSession(page);
    await session.send('Emulation.setDeviceMetricsOverride',{width:720,height:450,deviceScaleFactor:2,mobile:false});
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    await page.screenshot({path:'artifacts/movie2song-type-200-percent.png',fullPage:true});
    await session.send('Emulation.clearDeviceMetricsOverride');
  }
  await page.setViewportSize({width:1440,height:900});await page.evaluate(()=>document.documentElement.style.fontSize='200%');
  await expect(page.locator('.movie-deck')).toHaveCSS('font-size','32px');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.evaluate(()=>document.documentElement.style.fontSize='');
  if(info.project.name==='desktop'){
    await page.emulateMedia({media:'print'});
    for(const value of await page.locator('.movie-results,.results-main,.human-panel,.flow-panel,.model-note').evaluateAll(es=>es.map(e=>getComputedStyle(e).breakInside)))expect(value).toBe('auto');
    await expect(page.locator('.results-data-table thead th').first()).toHaveCSS('overflow-wrap','normal');
    for(const background of [false,true])await page.pdf({path:`artifacts/movie2song-type-print-${background}.pdf`,format:'A4',printBackground:background,margin:{top:'16mm',right:'16mm',bottom:'16mm',left:'16mm'}});
    await page.evaluate(()=>{const body=document.querySelector('.results-data-table tbody')!;const rows=Array.from(body.children);for(let i=0;i<40;i++)body.append(rows[i%rows.length].cloneNode(true));document.title='Pagination test fixture — repeated rows, not new research data';});
    await page.pdf({path:'artifacts/movie2song-type-print-long-table.pdf',format:'A4',printBackground:true,margin:{top:'16mm',right:'16mm',bottom:'16mm',left:'16mm'}});
    await page.emulateMedia({media:'screen'});
  }
  await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  if(before)expect(await page.locator('.intro h1,.personal-bio,.index-link').evaluateAll(es=>es.map(e=>({font:getComputedStyle(e).font,size:getComputedStyle(e).fontSize})))).toEqual(before.home);
  for(const file of ['movie2song.css','movie2song-pair.css','movie2song-results.css','movie2song-implementation.css']){
    const root=postcss.parse(await readFile(`src/${file}`,'utf8')),fonts:string[]=[];root.walkDecls(d=>{if(/^(font(?:-.+)?|line-height|letter-spacing)$/.test(d.prop))fonts.push(d.prop);});expect(fonts,`${file} must not own type declarations`).toEqual([]);
  }
  await writeFile(`artifacts/movie2song-type-computed-${info.project.name}.json`,JSON.stringify(audit,null,2));
});
