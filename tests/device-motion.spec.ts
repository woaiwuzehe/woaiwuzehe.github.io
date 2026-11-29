import {test,expect} from '@playwright/test';

test('Movie2Song stage lifts on selection, responds to pressing, and respects motion controls',async({page},info)=>{
  test.skip(info.project.name!=='desktop');
  await page.emulateMedia({reducedMotion:'no-preference'});await page.goto('/');
  const toggle=page.locator('.motion-toggle');if(await toggle.getAttribute('aria-pressed')==='false')await toggle.click();
  const entry=page.locator('#island-project-04'),device=entry.locator('.device');
  await entry.hover();await expect(device).toHaveCSS('transform','matrix(1, 0, 0, 1, 0, -5)');
  await page.mouse.down();await expect(device).toHaveCSS('transform','matrix(0.985, 0, 0, 0.985, 0, -2)');
  await page.mouse.up();await expect(page).toHaveURL('/projects/project-04');
  await page.getByRole('link',{name:'← Back to Constellation'}).click();await entry.focus();
  await expect(device).toHaveCSS('transform','matrix(1, 0, 0, 1, 0, -5)');
  await toggle.click();await entry.hover();await expect(device).toHaveCSS('transform','none');
  await toggle.click();await page.emulateMedia({reducedMotion:'reduce'});await entry.focus();
  await expect(device).toHaveCSS('transform','none');
});
