import {expect, test} from '@playwright/test';

test('frozen research, saved-case interaction, navigation and printing', async ({page}, info) => {
  const errors: string[] = [];
  page.on('pageerror', error => errors.push(error.message));
  await page.emulateMedia({colorScheme:'light'});
  await page.goto('/projects/project-01/');
  await expect(page.getByRole('heading', {level: 1})).toHaveText('DesignRepair');
  await expect(page.locator('.project-concept img')).toBeVisible();
  await expect(page.getByRole('link', {name: /View source/})).toHaveAttribute('href', 'https://github.com/woaiwuzehe/designrepair');
  const table = page.getByRole('region', {name: 'Frozen test results'});
  for (const [group, score, strict, protectedCount] of [['Original NF4','35/119 (29.4%)','0/119','21/119'],['Direct SFT','87/119 (73.1%)','115/119','0/119'],['Feedback-mixed SFT','99/119 (83.2%)','119/119','0/119']]) {
    const row = table.getByRole('row').filter({hasText: group});
    await expect(row).toContainText(score);
    await expect(row.getByRole('cell').nth(1)).toHaveText(protectedCount);
    await expect(row.getByRole('cell').nth(2)).toHaveText(strict);
  }
  const mobile = info.project.name === 'mobile';
  const fold = page.locator('.project-section-fold');
  const rail = page.locator('.project-section-rail');
  const nav = mobile ? page.locator('#project-contents') : rail;
  if (mobile) await fold.getByRole('button', {name:'Contents'}).click();
  await expect(nav.locator('a')).toHaveCount(5);
  if (!mobile) expect((await rail.boundingBox())!.x).toBeLessThan((await page.locator('main').boundingBox())!.x);
  await nav.getByRole('link',{name:'Case comparisons'}).click();
  await expect(nav.locator('a[href="#dr-cases"]')).toHaveAttribute('aria-current','location');
  const cases = page.getByRole('group', {name:'Select a test case'});
  for (const [title, measure] of [['Alignment and height','Top y = 60'], ['Inside the canvas','right edge 328 / 320'], ['Spacing and fill','Horizontal gap = -1 units']]) {
    await cases.getByRole('button', {name:title,exact:true}).click();
    if (mobile) await page.getByRole('group', {name:'Choose a comparison panel'}).getByRole('button', {name:'Feedback-mixed SFT'}).click();
    await expect(page.locator('.dr-comparison-grid figure:visible')).toHaveCount(mobile ? 1 : 3);
    await expect(page.locator('.dr-comparison-grid figure:visible .dr-measure').filter({hasText:measure}).last()).toBeVisible();
    await expect.poll(async()=>page.locator('.dr-comparison-grid image').evaluateAll(async images=>Promise.all(images.map(async image => (await fetch(image.getAttribute('href')!)).ok)))).toEqual([true,true,true]);
  }
  await page.getByRole('button',{name:'Show full canvas'}).click();
  await expect(page.locator('.dr-comparison-grid svg').first()).toHaveAttribute('viewBox','0 0 320 240');
  await page.getByRole('button',{name:'Switch to dark mode'}).click();
  await expect(page.locator('html')).toHaveAttribute('data-theme','dark');
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
  await page.getByText('Development history',{exact:true}).click();
  await expect(page.getByText('Four saved development cases')).toBeVisible();
  const report = await page.request.get(await page.getByRole('link',{name:'Full report',exact:true}).getAttribute('href') ?? '');
  expect(report.ok()).toBe(true);
  await page.emulateMedia({media:'print'});
  await expect(cases).toBeHidden();
  await expect(page.locator('.project-top')).toBeHidden();
  await expect(page.locator('.dr-comparison-grid figure:visible')).toHaveCount(3);
  if (!mobile) await page.pdf({path:info.outputPath('designrepair-print.pdf'),format:'A4',printBackground:true});
  expect(errors).toEqual([]);
});
