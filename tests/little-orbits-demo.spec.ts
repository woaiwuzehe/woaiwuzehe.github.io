import {test,expect} from '@playwright/test';
test('Local demo isolation, draft/publish, reset and step controls',async({page},info)=>{
  const requests:string[]=[];page.on('request',r=>{if(/\/api\/|typesafe\.ai|openai/.test(r.url()))requests.push(r.url());});
  await page.goto('/projects/project-05');const demo=page.locator('.lo-demo-screen');const sky=demo.locator('.shared-sky');
  expect(await demo.evaluate(el=>/[\u3400-\u9fff]/.test(el.textContent||''))).toBe(false);
  await page.getByRole('navigation',{name:'Demo steps'}).getByRole('button',{name:/Write an update/}).click();
  let sheet=demo.getByRole('dialog');await sheet.getByLabel('Your update').selectOption('rest');
  await sheet.getByRole('button',{name:'Preview my planet',exact:true}).click();
  await expect(sheet.locator('.resident')).toHaveAttribute('data-pose','lying');
  await sheet.getByRole('button',{name:'Sitting',exact:true}).click();await sheet.getByLabel('Warm light',{exact:true}).check();
  await sheet.getByLabel('Resident',{exact:true}).selectOption('human_long');
  await sheet.getByRole('button',{name:'Publish',exact:true}).click();
  await expect(sheet).toHaveCount(0);await expect(sky.locator('.resident').first()).toHaveAttribute('data-pose','sitting');
  await sky.locator('.shared-sky-planet').first().click();await expect(sheet).toContainText('I’m tired and want to lie down for a while.');await page.keyboard.press('Escape');
  await page.getByRole('navigation',{name:'Demo steps'}).getByRole('button',{name:/Send a satellite/}).click();
  await expect(sky.getByRole('button',{name:'Send a satellite',exact:true})).toBeFocused();
  await sky.getByRole('button',{name:'Send a satellite',exact:true}).click();await expect(sky.getByRole('button',{name:'Satellite sent'})).toHaveAttribute('aria-disabled','true');
  await page.reload();await expect(demo.locator('.lo-flight')).toHaveCSS('visibility','hidden');await expect(sky.getByRole('button',{name:'Satellite sent'})).toHaveCount(1);
  await page.getByRole('button',{name:'Reset demo'}).click();await expect(sky.locator('.resident').first()).toHaveAttribute('data-pose','sitting');
  await page.getByRole('navigation',{name:'Demo steps'}).getByRole('button',{name:/Adjust the scene/}).click();
  await expect(sheet).toBeVisible();await sheet.getByRole('button',{name:'Lying down'}).click();await sheet.getByRole('button',{name:'Cancel',exact:true}).click();
  await expect(sky.locator('.resident').first()).toHaveAttribute('data-pose','sitting');
  await page.locator('.lo-hero').scrollIntoViewIfNeeded();await page.screenshot({path:`artifacts/little-orbits-refined-${info.project.name}-full.png`,fullPage:true});expect(requests).toEqual([]);
});
test('Motion Off / reduced-motion: static feedback and no lasting satellite',async({page})=>{
  await page.addInitScript(()=>localStorage.setItem('atlas-motion','off'));await page.goto('/projects/project-05');
  const demo=page.locator('.lo-demo-screen');await demo.getByRole('button',{name:'Send a satellite',exact:true}).click();
  await expect(demo.locator('.lo-flight')).toHaveCSS('visibility','hidden');await expect(demo.locator('.shared-sky-notice')).toContainText('Satellite sent');
  await page.getByRole('button',{name:'Reset demo'}).click();await page.evaluate(()=>localStorage.setItem('atlas-motion','on'));await page.emulateMedia({reducedMotion:'reduce'});await page.reload();
  await demo.getByRole('button',{name:'Send a satellite',exact:true}).click();await expect(demo.locator('.lo-flight')).toHaveCSS('visibility','hidden');
});
test('record the shared-sky walkthrough',async({browser},info)=>{
  test.skip(info.project.name!=='desktop','Record once.');const context=await browser.newContext({viewport:{width:1440,height:900},recordVideo:{dir:'artifacts/little-orbits-interaction',size:{width:1440,height:900}}});const page=await context.newPage();
  await page.goto(`${process.env.PLAYWRIGHT_BASE_URL||'http://localhost:5173'}/projects/project-05`);const demo=page.locator('.lo-demo-screen');
  await demo.getByRole('button',{name:'Update my planet',exact:true}).click();await demo.getByRole('button',{name:'Preview my planet'}).click();await demo.getByRole('button',{name:'Sitting',exact:true}).click();
  await page.screenshot({path:'artifacts/little-orbits-interactive-preview.png'});await demo.getByRole('button',{name:'Publish',exact:true}).click();await demo.getByRole('button',{name:'Send a satellite',exact:true}).click();
  expect(await demo.locator('.lo-flight').evaluate(e=>e.getAnimations().length)).toBe(1);await page.waitForTimeout(1900);await expect(demo.locator('.lo-flight')).toHaveCSS('visibility','hidden');
  await page.screenshot({path:'artifacts/little-orbits-interactive-satellite.png'});const video=page.video();await context.close();await video?.saveAs('artifacts/little-orbits-demo-walkthrough.webm');
});
