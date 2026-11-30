import {test,expect} from '@playwright/test';
import {projects,projectSlots,projectUrl,projectNumber} from '../src/projects';

test('Published order, keyboard entry, stable routes and circular project navigation',async({page},info)=>{
 await page.goto('/');
 for(let i=0;i<projects.length;i++){
  const p=projects[i],index=page.locator(`#index-${p.slug}`);await index.focus();await expect(index).toHaveClass(/highlight/);
  await index.press('Enter');await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText(p.title);
  await expect(page.locator('.project-top .project-count')).toHaveText(`${projectNumber(i)} / 04`);
  await page.locator('.next-project').click();await expect(page).toHaveURL(projectUrl(projects[(i+1)%projects.length]));
  await page.locator('.previous-project').click();await expect(page).toHaveURL(projectUrl(p));
  await page.locator('.project-top a').click();
  if(info.project.name==='desktop')await page.locator(`#island-${p.slug}`).click();
  else{await page.locator(`[data-mobile-project="${i}"]`).tap();await page.locator('.mobile-map-info .window-link').click();}
  await expect(page).toHaveURL(projectUrl(p));await page.locator('.project-top a').click();
 }
 await page.goto('/projects/project-03');await expect(page.getByText('This project is not published.',{exact:true})).toBeVisible();
 await page.goto('/projects/unknown');await expect(page.getByRole('heading',{name:'Project not found.'})).toBeVisible();
});

test('Five-slot index and punch tape remain aligned under reduced motion',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('/');
 await expect(page.locator('.project-index th')).toHaveText(['#date','#name','#type']);
  await expect(page.locator('.project-index tbody tr')).toHaveCount(5);
  await expect(page.locator('.project-index tbody tr td:first-child')).toHaveText(projectSlots.map(p=>p.year||'—'));
  await expect(page.locator('.project-index tbody tr td:last-child')).toHaveText(projectSlots.map(p=>p.type||'—'));
 for(let i=0;i<projects.length;i++){
  await page.locator(`#index-${projects[i].slug}`).focus();await expect(page.locator('.tape-caption')).toContainText(`INDEX / ${projectNumber(i)}`);
  await expect(page.locator('.tape-group.selected')).toHaveCount(1);
 }
});
