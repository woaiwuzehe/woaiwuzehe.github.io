import {test,expect} from '@playwright/test';
test('Project contents, direct hashes, history and responsive layout',async({page},info)=>{
 test.setTimeout(60000);
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 for(const number of ['01','02','04','05']){
  if(number==='01'&&info.project.name==='desktop')await page.setViewportSize({width:1199,height:900});
  await page.goto(`./projects/project-${number}/`);
  const fold=page.locator('.project-section-fold'),button=fold.getByRole('button',{name:'Contents',exact:true});
  await expect(button).toBeVisible();await expect(button).toHaveAttribute('aria-expanded','false');
  expect((await button.boundingBox())!.width).toBeGreaterThanOrEqual(44);
  await button.click();const links=page.locator('#project-contents a');expect(await links.count()).toBeGreaterThanOrEqual(4);expect(await links.count()).toBeLessThanOrEqual(6);
  const href=await links.nth(2).getAttribute('href');await links.nth(2).click();
  await expect(button).toHaveAttribute('aria-expanded','false');expect(new URL(page.url()).hash).toBe(href);
  await expect(page.locator(`#project-contents a[href="${href}"]`)).toHaveAttribute('aria-current','location');
  await page.reload();await expect.poll(async()=>page.locator(href!).evaluate(e=>Math.round(e.getBoundingClientRect().top))).toBeLessThan(125);
  await button.click();const forward=await links.nth(1).getAttribute('href');await links.nth(1).click();await page.goBack();await expect.poll(()=>new URL(page.url()).hash).toBe(href);await page.goForward();
  await expect.poll(async()=>page.locator(forward!).evaluate(e=>Math.round(e.getBoundingClientRect().top))).toBeLessThan(125);
  for(const width of info.project.name==='desktop'?[1440,1280]:[768,390]){
   await page.setViewportSize({width,height:900});expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  }
  await page.evaluate(()=>window.scrollTo(0,document.documentElement.scrollHeight));
  const activeContents=await page.locator('.project-section-rail').isVisible()?page.locator('.project-section-rail'):page.locator('#project-contents');
  await expect(activeContents.locator('a').last()).toHaveAttribute('aria-current','location');
  const duplicates=await page.evaluate(()=>{const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);return ids.filter((id,i)=>ids.indexOf(id)!==i);});expect(duplicates).toEqual([]);
 }
 await page.goto('./projects/project-05/');await page.locator('.project-concept img').waitFor();
 await page.locator('.section-fold-button').focus();await page.keyboard.press('Enter');await expect(page.locator('.section-fold-button')).toHaveAttribute('aria-expanded','true');
 await page.screenshot({path:`artifacts/littleorbits-sections-${info.project.name}.png`,fullPage:true});
 await page.emulateMedia({reducedMotion:'reduce'});await page.locator('#project-contents a').nth(1).click();
 await page.goto('./projects/project-01/');
 if(info.project.name==='desktop'){
  await page.setViewportSize({width:1920,height:1080});const rail=page.locator('.project-section-rail');await expect(rail).toBeVisible();
  await rail.locator('a').nth(2).click();await expect(rail.locator('a').nth(2)).toHaveAttribute('aria-current','location');
  expect((await rail.boundingBox())!.x).toBeGreaterThanOrEqual(0);await page.screenshot({path:'artifacts/designrepair-sections-wide.png'});
 }
 expect(errors).toEqual([]);
});

test('Delayed run data restores a deep link once, without overriding user input',async({page})=>{
 let release=()=>{};let gate=new Promise<void>(resolve=>{release=resolve;});
 await page.route('**/goal-mode/goal-mode-preview.json',async route=>{await gate;await route.continue();});
 await page.goto('./projects/project-02/#gm-evidence');
 await expect(page.getByRole('status').filter({hasText:'Loading recorded evidence'})).toBeVisible();release();
 await expect(page.getByRole('heading',{name:'Old response rejected'})).toBeVisible();
 await expect.poll(()=>page.locator('#gm-evidence').evaluate(e=>Math.round(e.getBoundingClientRect().top)-Math.round(parseFloat(getComputedStyle(e).scrollMarginTop)))).toBe(0);
 gate=new Promise<void>(resolve=>{release=resolve;});
 await page.reload();await expect(page.getByRole('status').filter({hasText:'Loading recorded evidence'})).toBeVisible();
 await page.keyboard.press('Home');await page.evaluate(()=>window.scrollTo(0,0));release();
 await expect(page.getByRole('heading',{name:'Old response rejected'})).toBeAttached();expect(await page.evaluate(()=>window.scrollY)).toBe(0);
});
