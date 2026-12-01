import {openAboutIfMobile} from './navigation-helpers';
import {test,expect} from '@playwright/test';
const titles=['DesignRepair','Goal Mode','Little Orbits','Movie2Song','Design into Motion'];
const slugs=['project-01','project-02','project-05','project-04','future-project-05'];
test('Five readable projects keep their stable routes',async({page},info)=>{
 await page.goto('./');await expect(page.locator('.project-index .index-link')).toHaveText(titles);
 await expect(page.locator('.project-index tbody td:first-child')).toHaveText([...Array(4).fill('2026'),'2024']);
 await expect(page.locator('#index-project-03,#island-project-03')).toHaveCount(0);
 await expect(page.locator('.islands>.island')).toHaveCount(5);await expect(page.locator('.mobile-map-node')).toHaveCount(5);
 await expect(page.locator('.project-slot-count')).toHaveText('5 project slots · 5 write-ups');
 await expect(page.locator('.island-4 .window-type')).toHaveText('AI / Full-stack');
 await expect(page.locator('.map-footer')).not.toContainText('ZW');
 await expect(page.locator('.island-0 [data-device="designrepair-workbench"] [data-editing-stylus]')).toHaveCount(1);
 await expect(page.locator('.island-0 [data-workbench-base]')).toHaveCount(1);
 await page.screenshot({path:`artifacts/four-projects-${info.project.name}-home.png`,fullPage:true});
 for(let i=0;i<slugs.length;i++){
  await page.goto(`./projects/${slugs[i]}/`);await page.reload();await expect(page.getByRole('heading',{level:1})).toHaveText(titles[i]);
  await expect(page.locator('.project-top .project-count')).toHaveText(`0${i+1} / 05`);
  await expect(page.locator('.next-project')).toHaveAttribute('href',new RegExp(`/projects/${slugs[(i+1)%5]}$`));
  await expect(page.locator('.previous-project')).toHaveAttribute('href',new RegExp(`/projects/${slugs[(i+4)%5]}$`));
  if(i===2)await expect(page.locator('.project-opening .lo-label')).toContainText('AI / Full-stack');
 }
 await page.goto('./projects/project-03/');await expect(page.getByText('This project is not published.',{exact:true})).toBeVisible();
});

test('Contact uses real links, copy feedback, focus handling and a scrollable small dialog',async({page,context},info)=>{
 await context.grantPermissions(['clipboard-read','clipboard-write']);
 await page.goto('./');await openAboutIfMobile(page);const trigger=page.getByRole('button',{name:'Contact me',exact:true});await trigger.click();
 const dialog=page.getByRole('dialog',{name:'Contact me',exact:true});
 await expect(dialog.locator('svg[aria-hidden="true"]')).toHaveCount(5);
 await expect(dialog.getByText('Say hello.',{exact:true})).toHaveCount(0);
 await expect(dialog.locator('.contact-meeting')).toHaveCount(1);
 expect(await dialog.locator('.personal-dialog-body').evaluate(e=>e.firstElementChild?.className)).toBe('contact-meeting');
 const meetingHeading=dialog.getByRole('heading',{name:'Get in touch',exact:true});
 expect(await meetingHeading.evaluate(e=>getComputedStyle(e).fontSize)).toBe(await dialog.locator('.contact-list dt').first().evaluate(e=>getComputedStyle(e).fontSize));
 expect((await dialog.getByRole('link',{name:/Book a meeting/}).boundingBox())!.y).toBeLessThan((await dialog.locator('.contact-list').boundingBox())!.y);
 await expect(dialog.getByRole('link',{name:'zeheng_wu@berkeley.edu',exact:true})).toHaveAttribute('href','mailto:zeheng_wu@berkeley.edu');
 for(const [label,url] of [['GitHub','https://github.com/woaiwuzehe'],['LinkedIn','https://www.linkedin.com/in/zeheng-w-5a2989210/'],['Book a meeting','https://calendar.app.google/NQrrngoZsfwJaPKx9']]){
  const link=dialog.getByRole('link',{name:new RegExp(label)});await expect(link).toHaveAttribute('href',url);await expect(link).toHaveAttribute('target','_blank');await expect(link).toHaveAttribute('rel','noopener noreferrer');
 }
 await expect(dialog).toContainText('github.com/woaiwuzehe');await expect(dialog).toContainText('linkedin.com/in/zeheng-w-5a2989210');await expect(dialog.locator('.missing-info')).toHaveCount(0);
 await dialog.getByRole('button',{name:'Copy email address',exact:true}).click();await expect(dialog.getByRole('status')).toHaveText('Email copied.');
 for(const width of info.project.name==='desktop'?[1440,1280,768]:[390,360]){
  await page.setViewportSize({width,height:844});expect(await dialog.evaluate(e=>e.scrollWidth<=e.clientWidth)).toBe(true);
  await page.screenshot({path:`artifacts/contact-real-${width}.png`});
 }
 await page.setViewportSize({width:390,height:420});await dialog.getByRole('link',{name:/LinkedIn/}).scrollIntoViewIfNeeded();
 expect((await dialog.getByRole('button',{name:'Close dialog'}).boundingBox())!.y).toBeGreaterThanOrEqual(0);
 const close=dialog.getByRole('button',{name:'Close dialog'});await close.focus();await page.keyboard.press('Shift+Tab');await expect(dialog.getByRole('link',{name:/LinkedIn/})).toBeFocused();
 await page.keyboard.press('Tab');await expect(close).toBeFocused();await page.keyboard.press('Escape');await expect(dialog).not.toBeVisible();await expect(page.locator('.mobile-about-entry')).toBeFocused();
});
