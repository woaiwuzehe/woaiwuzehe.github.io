import {test,expect} from '@playwright/test';
import {projects,projectUrl} from '../src/projects';

test('all five index, building and window routes, refresh, next/previous cycles and atlas restoration',async({page},info)=>{
  const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('/');
  for(let i=0;i<projects.length;i++){
    const p=projects[i],index=page.locator(`#index-${p.slug}`);
    await index.focus();await expect(index).toHaveClass(/highlight/);
    await expect(page.locator(`#island-${p.slug}`).locator('..')).toHaveClass(/highlight/);
    await index.press('Enter');await expect(page).toHaveURL(projectUrl(p));
    await page.reload();await expect(page).toHaveTitle(`${p.title} — Zeheng Wu`);
    await expect(page.getByRole('heading',{level:1})).toHaveText(p.slug==='project-04'?'Two songs. One scene.':p.title);
    await expect(page.locator('.project-summary')).toHaveText(p.slug==='project-04'?'The same songs. Two different moments.':p.summary);
    await expect(page.locator('.project-top span')).toHaveText(`${String(i+1).padStart(2,'0')} / 05`);
    await expect(page.locator('.project-meta,.project-figure,.reading-section')).toHaveCount(0);
    await page.locator('.next-project').click();await expect(page).toHaveURL(projectUrl(projects[(i+1)%projects.length]));
    await page.locator('.previous-project').click();await expect(page).toHaveURL(projectUrl(p));
    await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(0);
    await page.locator('.project-top a').click();await expect(page).toHaveURL('/');
    const unit=page.locator(`#island-${p.slug}`).locator('..');
    await expect(unit.getByRole('img')).toHaveAttribute('aria-label',p.illustrationAlt);
    await unit.locator('.window-link').click();await expect(page).toHaveURL(projectUrl(p));
    await page.locator('.project-top a').click();
    await page.locator(`#island-${p.slug}`).click();await expect(page).toHaveURL(projectUrl(p));
    await page.locator('.project-top a').click();
  }
  const last=projects[projects.length-1];const entry=page.locator(`#island-${last.slug}`);
  await entry.scrollIntoViewIfNeeded();await page.waitForTimeout(80);const scroll=await page.evaluate(()=>scrollY);
  await entry.click();await page.goBack();await expect.poll(()=>page.evaluate(()=>scrollY)).toBe(scroll);await expect(entry).toBeFocused();
  await page.screenshot({path:info.outputPath('five-projects.png'),fullPage:true});
  await page.goto('/projects/unknown');await expect(page.getByRole('heading',{name:'Project not found.'})).toBeVisible();
  await page.getByRole('link',{name:'Return to Atlas'}).click();await expect(page).toHaveURL('/');
  expect(errors).toEqual([]);
});

test('five placeholders, no old labels, reduced motion and index alignment',async({page})=>{
  await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
  await expect(page.locator('.project-index th')).toHaveText(['#date','#name','#type']);
  await expect(page.locator('.project-index tbody tr')).toHaveCount(projects.length);
  await expect(page.locator('.project-index tbody tr td:first-child')).toHaveText(projects.map(p=>p.year || '—'));
  await expect(page.locator('.project-index tbody tr td:last-child')).toHaveText(projects.map(p=>p.type || '—'));
  await expect(page.locator('.window-bar')).toContainText(projects.map(p=>p.title));
  await expect(page.locator('.window-body p')).toHaveText(projects.map(p=>p.summary));
  await expect(page.locator('.map-title p')).toHaveText('Selected explorations.');
  for(const p of projects){await page.locator(`#index-${p.slug}`).focus();await expect(page.locator(`#island-${p.slug} .device`)).toHaveCSS('transform','none');}
  expect(await page.locator('.atlas').innerText()).not.toMatch(/LLM|Harness|Inflatable|Software|Four projects/i);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
