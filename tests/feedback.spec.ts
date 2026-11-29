import { test, expect } from '@playwright/test';

test('shared footer baseline and navigation-driven tape', async ({ page }, testInfo) => {
  const sizes = testInfo.project.name === 'desktop' ? [{ width: 1366, height: 768 }, { width: 1440, height: 900 }] : [{ width: 390, height: 844 }];
  for (const size of sizes) {
    await page.setViewportSize(size);
    await page.goto('/');
    if (testInfo.project.name === 'desktop') {
      const left = (await page.locator('.sidebar-footer span').first().boundingBox())!;
      const right = (await page.locator('.map-footer span').first().boundingBox())!;
      expect(Math.abs(left.y + left.height - right.y - right.height)).toBeLessThan(.5);
      const sidebar = (await page.locator('.sidebar').boundingBox())!;
      expect(sidebar.y + sidebar.height).toBeLessThanOrEqual(left.y);
      for (const label of await page.locator('.project-window').all()) {
        const b = (await label.boundingBox())!;
        expect(b.y + b.height).toBeLessThan(size.height);
      }
    }
    for (let i = 0; i < 5; i++) {
      await page.locator('.index-link').nth(i).focus();
      await expect(page.locator('.tape-caption')).toContainText(`INDEX / 0${i + 1}`);
      await expect(page.locator('.tape-group.selected')).toHaveCount(1);
      await expect(page.locator('.tape-group.selected .tape-number')).toHaveText(`0${i + 1}`);
      await expect(page.locator('.feedback-loop')).toHaveClass(/has-selection/);
      await expect(page.locator('.loop-dot')).toHaveCSS('animation-play-state', 'paused');
    }
    await page.locator('.motion-toggle').focus();
    await expect(page.locator('.feedback-loop')).not.toHaveClass(/has-selection/);
    await expect(page.locator('.tape-caption')).toContainText('INDEX / —');
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    await page.screenshot({ path: testInfo.outputPath(`feedback-${size.width}.png`), fullPage: true });
  }
});

test('motion toggle, reduced motion and hidden document suspend animation', async ({ page }, testInfo) => {
  await page.goto('/');
  const button = page.getByRole('button', { name: 'Motion: On' });
  await button.click();
  await expect(page.getByRole('button', { name: 'Motion: Off' })).toHaveAttribute('aria-pressed', 'false');
  if (testInfo.project.name === 'desktop') await expect(page.locator('.loop-dot')).toHaveCSS('animation-play-state', 'paused');
  else await expect(page.locator('.loop-dot')).toHaveCSS('animation-name', 'none');
  await page.reload();
  await expect(page.getByRole('button', { name: 'Motion: Off' })).toBeVisible();
  await page.getByRole('button', { name: 'Motion: Off' }).click();
  if (testInfo.project.name === 'desktop') {
    await expect(page.locator('.loop-dot')).toHaveCSS('animation-duration', '18s');
    const before = await page.locator('.loop-dot').evaluate(e => getComputedStyle(e).offsetDistance);
    await page.waitForTimeout(250);
    expect(await page.locator('.loop-dot').evaluate(e => getComputedStyle(e).offsetDistance)).not.toBe(before);
  }
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: true }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.locator('.atlas')).toHaveClass(/motion-paused/);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, value: false }); document.dispatchEvent(new Event('visibilitychange')); });
  await expect(page.locator('.atlas')).toHaveClass(/motion-running/);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.evaluate(()=>localStorage.removeItem('atlas-motion'));
  await page.reload();
  await expect(page.getByRole('button', { name: 'Motion: Off' })).toBeEnabled();
  await expect(page.locator('.loop-dot')).toHaveCSS('animation-name', 'none');
  await page.locator('#index-project-03').focus();
  await expect(page.locator('.tape-caption')).toContainText('INDEX / 03');
  await expect(page.locator('.tape-track')).toHaveCSS('transition-duration', '0s');
});
