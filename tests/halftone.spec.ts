import { test, expect } from '@playwright/test';

test('halftone is deterministic, static, readable and resizes without extra DOM', async ({ page }, testInfo) => {
  await page.goto('/');
  await page.evaluate(()=>localStorage.setItem('atlas-motion','off'));await page.reload();
  await page.evaluate(async () => { await document.fonts.ready; await new Promise<void>(resolve => requestAnimationFrame(() => requestAnimationFrame(() => resolve()))); });
  const terrain = page.locator('canvas.halftone-terrain');
  await expect(terrain).toHaveAttribute('data-ready', 'true');
  await expect(terrain).toHaveAttribute('aria-hidden', 'true');
  await expect(terrain).toHaveCSS('pointer-events', 'none');
  expect(Number(await terrain.getAttribute('data-points'))).toBeGreaterThan(testInfo.project.name === 'mobile' ? 400 : 1000);
  expect(await page.locator('.map-frame *').count()).toBeLessThan(350);
  const first = await terrain.evaluate((node: HTMLCanvasElement) => node.toDataURL());
  await page.waitForTimeout(300);
  expect(await terrain.evaluate((node: HTMLCanvasElement) => node.toDataURL())).toBe(first);
  await page.reload();
  await expect(terrain).toHaveAttribute('data-ready', 'true');
  await expect.poll(() => terrain.evaluate((node: HTMLCanvasElement) => node.toDataURL())).toBe(first);
  const cleanLabels = await terrain.evaluate((node: HTMLCanvasElement) => {
    const rect = node.getBoundingClientRect();
    const context = node.getContext('2d')!;
    return [...node.parentElement!.querySelectorAll('.project-window')].every(label => {
      const b = label.getBoundingClientRect();
      const x = Math.round((b.x + b.width / 2 - rect.x) * node.width / rect.width);
      const y = Math.round((b.y + b.height / 2 - rect.y) * node.height / rect.height);
      return context.getImageData(x, y, 1, 1).data[3] === 0;
    });
  });
  expect(cleanLabels).toBe(true);
  await page.screenshot({ path: testInfo.outputPath('halftone.png'), fullPage: true });
  await page.setViewportSize({ width: testInfo.project.name === 'desktop' ? 1366 : 320, height: 768 });
  await expect.poll(() => terrain.evaluate((node: HTMLCanvasElement) => {const b=node.getBoundingClientRect();return node.width===Math.round(b.width*Math.min(devicePixelRatio,2,Math.sqrt(2_000_000/(b.width*b.height))));})).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
