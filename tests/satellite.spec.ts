import {test,expect} from '@playwright/test';

test('hidden launch, single satellite, safe route, pause, transmission and focus restoration',async({page},info)=>{
  await page.goto('/');await page.evaluate(()=>document.fonts.ready);
  const launch=page.getByRole('button',{name:'in orbit',exact:true});
  await expect(launch).toHaveAccessibleDescription('Launch a small satellite');
  await expect(page.locator('.satellite')).toHaveCount(0);
  const before=await page.locator('.personal-bio').last().boundingBox();
  await launch.focus();await launch.press('Enter');
  const satellite=page.locator('.satellite');await expect(satellite).toBeVisible();await expect(satellite).toHaveCount(1);
  const after=(await page.locator('.personal-bio').last().boundingBox())!;expect(after.height).toBe(before!.height);expect(after.width).toBe(before!.width);
  const hit=(await satellite.boundingBox())!;expect(hit.width).toBe(44);expect(hit.height).toBe(44);
  const safe=await page.locator('.satellite-guide path').evaluate((path:SVGPathElement)=>{
    const frame=path.closest('.map-frame')!,b=frame.getBoundingClientRect();
    const obstacles=[...frame.querySelectorAll('.project-window,.island-entry,.map-title h2,.map-title p')].map(n=>n.getBoundingClientRect());
    for(let i=0;i<=400;i++){const p=path.getPointAtLength(path.getTotalLength()*i/400),x=p.x+b.x,y=p.y+b.y;
      if(obstacles.some(r=>x+22>r.x&&x-22<r.right&&y+22>r.y&&y-22<r.bottom))return false;
    }return true;
  });expect(safe).toBe(true);
  if(info.project.name==='desktop'){
    await page.locator('.map-toolbar button').first().focus();await expect(satellite).toHaveAttribute('data-moving','true');
    const p=await satellite.getAttribute('style');await page.waitForTimeout(120);expect(await satellite.getAttribute('style')).not.toBe(p);
    const current=(await satellite.boundingBox())!;await page.mouse.move(current.x+22,current.y+22);await expect(satellite).toHaveAttribute('data-moving','false');
    const paused=await satellite.getAttribute('style');await page.waitForTimeout(120);expect(await satellite.getAttribute('style')).toBe(paused);
  }else await expect(satellite).toHaveAttribute('data-moving','false');
  await satellite.focus();await expect(satellite.locator('.satellite-hint')).toBeVisible();
  await satellite.press('Enter');const dialog=page.getByRole('dialog',{name:'A small transmission',exact:true});
  await expect(dialog).toBeVisible();await expect(dialog.locator('.personal-dialog-body')).toHaveText('Some conversations become constellations.');
  await expect(dialog.getByRole('button')).toHaveCount(1);await expect(satellite).toHaveAttribute('data-moving','false');
  await page.keyboard.press('Tab');expect(await dialog.evaluate(n=>n.contains(document.activeElement))).toBe(true);
  await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(satellite).toBeFocused();
  await launch.click();await expect(satellite).toHaveCount(1);await expect(satellite).toHaveClass(/satellite-highlight/);
  await satellite.click();await dialog.getByRole('button',{name:'Close dialog'}).click();await expect(satellite).toBeFocused();
  await page.screenshot({path:info.outputPath('satellite.png')});
});

test('Motion Off and reduced motion park the satellite safely without losing interaction',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  await page.getByRole('button',{name:'in orbit',exact:true}).click();
  const satellite=page.locator('.satellite');await expect(satellite).toBeVisible();await expect(satellite).toHaveAttribute('data-moving','false');
  await page.locator('.motion-toggle').focus();const initial=await satellite.getAttribute('style');await page.waitForTimeout(200);expect(await satellite.getAttribute('style')).toBe(initial);
  await satellite.click();await expect(page.getByRole('dialog',{name:'A small transmission'})).toBeVisible();await page.keyboard.press('Escape');
  await page.emulateMedia({reducedMotion:'no-preference'});
  const toggle=page.locator('.motion-toggle');if(await toggle.getAttribute('aria-pressed')==='true')await toggle.click();
  await expect(satellite).toHaveAttribute('data-moving','false');
  const box=(await satellite.boundingBox())!,map=(await page.locator('.map-frame').boundingBox())!;
  expect(box.x+box.width).toBeLessThanOrEqual(map.x+map.width);expect(box.y).toBeGreaterThanOrEqual(map.y);expect(box.y-map.y).toBeLessThan(70);
  await page.evaluate(()=>{Object.defineProperty(document,'hidden',{configurable:true,value:true});document.dispatchEvent(new Event('visibilitychange'));});
  await expect(satellite).toHaveAttribute('data-moving','false');
});
