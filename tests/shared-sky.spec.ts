import {test,expect} from '@playwright/test';
for(const target of ['product','portfolio'] as const){
test(`${target}: complete sky and sheet flow at small mobile sizes`,async({page},info)=>{
  await page.addInitScript(()=>{localStorage.setItem('orbits-language','en');localStorage.setItem('atlas-motion','off');localStorage.setItem('orbits-motion','off');sessionStorage.clear();});
  await page.goto(target==='product'?'http://127.0.0.1:5174/demo':'/projects/project-05');
  const area=target==='product'?page.locator('.sky-product'):page.locator('.lo-demo-screen');
  const sky=area.locator('.shared-sky');
  for(const size of [{width:320,height:568},{width:390,height:844}]){
    await page.setViewportSize(size);await sky.scrollIntoViewIfNeeded();
    await expect(sky.locator('.shared-sky-planet')).toHaveCount(2);
    expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
    for(const el of await sky.locator('.shared-sky-planet,.shared-sky-actions>button').all()){
      const b=await el.boundingBox();expect(b).not.toBeNull();expect(b!.y).toBeGreaterThanOrEqual(0);expect(b!.y+b!.height).toBeLessThanOrEqual(size.height+1);expect(b!.height).toBeGreaterThanOrEqual(44);
    }
    expect(await area.evaluate(el=>el.scrollHeight<=el.clientHeight+1)).toBe(true);
    if(info.project.name==='mobile'){
      if(target==='product')await page.screenshot({path:`artifacts/shared-sky-product-${size.width}.png`});
      else await page.locator('.lo-demo-phone').screenshot({path:`artifacts/shared-sky-demo-phone-${size.width}.png`});
    }
  }
  await sky.locator('.shared-sky-planet').first().click();
  await expect(area.getByRole('dialog')).toBeVisible();
  await area.getByRole('button',{name:'Close',exact:true}).click();
  await expect(area.getByRole('dialog')).toHaveCount(0);
  await sky.locator('.shared-sky-planet').last().focus();await page.keyboard.press('Enter');
  await expect(area.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');
  await expect(sky.locator('.shared-sky-planet').last()).toBeFocused();
  await sky.getByRole('button',{name:'Update my planet',exact:true}).click();
  const sheet=area.getByRole('dialog');await expect(sheet).toBeVisible();
  if(target==='portfolio'){
    await sheet.getByLabel('Your update').selectOption('rest');
    await sheet.getByRole('button',{name:'Preview my planet'}).click();
    await sheet.getByRole('button',{name:'Sitting',exact:true}).click();
    await sheet.getByRole('button',{name:'Publish',exact:true}).click();
  }else{
    const sample=sheet.locator('.sample-list button').first();await sample.click();
    const preview=sheet.getByRole('button',{name:'Preview my planet',exact:true});
    if(await preview.count())await preview.click();
    await sheet.getByRole('button',{name:/^Publish to my planet/}).click();
  }
  await expect(area.getByRole('dialog')).toHaveCount(0);
  if(target==='portfolio')await sky.locator('.shared-sky-planet').last().click();
  await area.getByRole('button',{name:'Send a satellite',exact:true}).click();
  await expect(sky.locator('[role="status"]')).not.toBeEmpty();
  await expect(area.locator('.satellite-flight,.lo-flight')).toHaveCSS('visibility','hidden');
  await page.getByRole('button',{name:'Reset demo',exact:true}).click();
  await expect(sky.locator('.shared-sky-planet')).toHaveCount(2);
  await page.setViewportSize({width:info.project.name==='desktop'?1440:390,height:info.project.name==='desktop'?900:844});
  await sky.scrollIntoViewIfNeeded();
  await page.screenshot({path:`artifacts/shared-sky-${target}-${info.project.name}.png`,fullPage:target==='portfolio'});
});}
test('Product long update stays readable in a scrolling sheet',async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.addInitScript(()=>{localStorage.setItem('orbits-language','en');sessionStorage.clear();});
  const analysis:string[]=[];page.on('request',r=>{if(r.url().includes('/api/analysis'))analysis.push(r.url());});
  await page.goto('http://127.0.0.1:5174/demo');
  await page.locator('.shared-sky-actions').getByRole('button',{name:'Update my planet',exact:true}).click();
  const note='A quiet afternoon. I am reading and making tea. '.repeat(5);
  await page.getByRole('textbox',{name:'My update',exact:true}).fill(note);
  await page.getByRole('button',{name:'Customize manually',exact:true}).click();
  await page.getByRole('button',{name:/^Publish to my planet/}).click();
  await page.locator('.shared-sky-planet').first().click();
  await expect(page.getByRole('dialog').locator('.detail-text')).toHaveText(note.trim());
  expect(await page.getByRole('dialog').evaluate(el=>el.scrollHeight>el.clientHeight)).toBe(true);
  await page.getByRole('button',{name:'Close',exact:true}).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);expect(analysis).toEqual([]);
});
