import type {Page} from '@playwright/test';
export async function openAboutIfMobile(page:Page){if(await page.locator('.mobile-about-entry').isVisible())await page.locator('.mobile-about-entry').click();}
export async function enterProject(page:Page,index:number,slug:string){if(await page.locator('.mobile-constellation').isVisible()){await page.locator(`[data-mobile-project="${index}"]`).tap();await page.locator('#project-preview a').click();}else await page.locator(`#index-${slug}`).click();}
