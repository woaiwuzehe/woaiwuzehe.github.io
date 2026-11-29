import { test, expect } from '@playwright/test';

test('biography, constellation title, functional toolbar and accessible missing-data dialogs',async({page},testInfo)=>{
  await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  await expect(page).toHaveTitle('Zeheng Wu — Constellation');
  await expect(page.locator('.map-title h2')).toHaveText('Constellation');
  await expect(page.locator('.personal-bio')).toHaveText(['I studied architecture,\nthen wandered into code.\nThe plan was fairly simple.\nThe plan is now out of date.','I build things, follow questions,\nand occasionally return.\nA few findings are collected here.\nThe rest are still in orbit.']);
  await expect(page.locator('.personal-bio').first()).toHaveCSS('font-size','16px');
  await expect(page.locator('.map-toolbar button')).toHaveText(['Motion: On','Contact me','Resume']);
  expect((await page.request.get('/cursors/arrow.svg')).status()).toBe(200);
  expect((await page.request.get('/cursors/hand.svg')).status()).toBe(200);
  if(testInfo.project.name==='desktop'){
    expect(await page.locator('html').evaluate(e=>getComputedStyle(e).cursor)).toContain('arrow.svg');
    expect(await page.getByRole('button',{name:'Contact me',exact:true}).evaluate(e=>getComputedStyle(e).cursor)).toContain('hand.svg');
    await expect(page.locator('.personal-bio').first()).toHaveCSS('cursor','text');
  }else expect(await page.locator('html').evaluate(e=>getComputedStyle(e).cursor)).not.toContain('/cursors/');
  for(const name of ['Contact me','Resume']){
    const trigger=page.getByRole('button',{name,exact:true});await trigger.click();
    const dialog=page.getByRole('dialog',{name,exact:true});await expect(dialog).toBeVisible();
    await expect(page.locator('dialog[open]')).toHaveCount(1);
    await expect(page.locator('body')).toHaveCSS('overflow','hidden');
    await expect(dialog.getByRole('link')).toHaveCount(0);
    if(name==='Contact me'){await expect(dialog.getByRole('heading',{name:'Say hello.'})).toBeVisible();await expect(dialog.getByRole('button',{name:'Copy email'})).toHaveCount(0);}
    else {await expect(dialog).toContainText('resume PDF not supplied');await expect(dialog).toContainText('no confirmed information supplied');}
    for(let i=0;i<6;i++){await page.keyboard.press('Tab');expect(await dialog.evaluate(e=>e.contains(document.activeElement))).toBe(true);}
    await page.keyboard.press('Shift+Tab');expect(await dialog.evaluate(e=>e.contains(document.activeElement))).toBe(true);
    const box=(await dialog.boundingBox())!;expect(box.x).toBeGreaterThanOrEqual(0);expect(box.y).toBeGreaterThanOrEqual(0);expect(box.x+box.width).toBeLessThanOrEqual(page.viewportSize()!.width);expect(box.y+box.height).toBeLessThanOrEqual(page.viewportSize()!.height);
    await page.screenshot({path:testInfo.outputPath(`${name}.png`)});
    await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
    await trigger.click();await page.getByRole('button',{name:'Close dialog'}).click();await expect(trigger).toBeFocused();
    await trigger.click();await page.mouse.click(4,4);await expect(dialog).not.toBeVisible();await expect(trigger).toBeFocused();
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.screenshot({path:testInfo.outputPath('constellation.png'),fullPage:true});
  await page.setViewportSize({width:320,height:500});
  await page.getByRole('button',{name:'Resume',exact:true}).click();
  const small=page.getByRole('dialog',{name:'Resume'});
  expect(await small.locator('.personal-dialog-body').evaluate(e=>e.scrollHeight>e.clientHeight)).toBe(true);
  expect((await small.boundingBox())!.y+(await small.boundingBox())!.height).toBeLessThanOrEqual(500);
});

test('configured contact and PDF branches use real link semantics, clipboard and named download',async({page})=>{
  // Isolated browser-only fixture; no sample identity data is written to the website config.
  await page.route('**/src/personal.ts',async route=>route.fulfill({contentType:'application/javascript',body:`export const personal={biography:['Fixture'],contact:{email:'clipboard@example.test',github:'https://example.test/github',linkedin:'https://example.test/linkedin'},resume:{summary:'Fixture',experience:[],education:[],skills:[],pdf:'/resume-fixture.pdf'}};`}));
  await page.addInitScript(()=>{Object.defineProperty(navigator,'clipboard',{value:{writeText:async(text:string)=>{(window as unknown as {copied:string}).copied=text;}}});});
  await page.route('**/resume-fixture.pdf',route=>route.fulfill({contentType:'application/pdf',body:'%PDF-1.4\n%%EOF'}));
  await page.goto('/');await page.getByRole('button',{name:'Contact me',exact:true}).click();
  const contact=page.getByRole('dialog',{name:'Contact me'});
  await expect(contact.locator('a[href^="mailto:"]')).toHaveAttribute('href','mailto:clipboard@example.test');
  await expect(contact.getByRole('link',{name:'GitHub'})).toHaveAttribute('target','_blank');
  await expect(contact.getByRole('link',{name:'LinkedIn'})).toHaveAttribute('rel','noopener noreferrer');
  await contact.getByRole('button',{name:'Copy email'}).click();await expect(contact.getByRole('status')).toHaveText('Email copied.');
  expect(await page.evaluate(()=>(window as unknown as {copied:string}).copied)).toBe('clipboard@example.test');
  await page.keyboard.press('Escape');await page.getByRole('button',{name:'Resume',exact:true}).click();
  const resume=page.getByRole('dialog',{name:'Resume'});await expect(resume.getByRole('link',{name:'Open PDF'})).toHaveAttribute('target','_blank');
  const download=page.waitForEvent('download');await resume.getByRole('link',{name:'Download PDF'}).click();expect((await download).suggestedFilename()).toBe('Zeheng-Wu-Resume.pdf');
});
