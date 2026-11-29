import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
const route='/projects/project-04';
test('shared compact record rows, alignment, real external links, focus and answered state',async({page},info)=>{
  const width=info.project.name==='desktop'?1440:375;await page.setViewportSize({width,height:900});
  const data=JSON.parse(await readFile('public/movie2song/movie2song-preview.json','utf8'));
  await page.goto(route);await expect(page.locator('.pair-song')).toHaveCount(2);await page.evaluate(()=>document.fonts.ready);
  for(const row of await page.locator('.pair-song').all()){
    const id=await row.getAttribute('data-song-id'),song=data.pair.find((s:any)=>s.song_id===id);
    await expect(row.locator('h3')).toHaveCSS('font-size','16px');await expect(row.locator('h3')).toHaveCSS('font-weight','600');await expect(row.locator('h3')).toHaveCSS('line-height','20.8px');
    await expect(row.locator('.song-artist')).toHaveCSS('font-size','14px');await expect(row.locator('.song-artist')).toHaveCSS('font-weight','400');
    await expect(row.locator('.pair-letter')).toHaveCSS('font-size','12px');await expect(row.locator('.pair-song-copy')).toHaveCSS('gap','4px');
    await expect(row.locator('h3')).toHaveCSS('margin','0px');await expect(row.locator('.song-artist')).toHaveCSS('margin','0px');
    await expect(row).toHaveCSS('padding','14px 16px');
    const geometry=await row.evaluate(e=>{const r=e.getBoundingClientRect(),children=Array.from(e.children).map(c=>c.getBoundingClientRect()),title=e.querySelector('h3')!.getBoundingClientRect(),artist=e.querySelector('.song-artist')!.getBoundingClientRect();return {height:r.height,columns:getComputedStyle(e).gridTemplateColumns.split(' '),centers:children.map(c=>c.top+c.height/2),textGap:artist.top-title.bottom,cover:children[1].width};});
    expect(geometry.columns[0]).toBe('20px');expect(geometry.columns[1]).toBe('48px');expect(geometry.columns[3]).toBe('40px');expect(geometry.cover).toBe(48);
    expect(Math.max(...geometry.centers)-Math.min(...geometry.centers)).toBeLessThan(1);expect(geometry.textGap).toBeCloseTo(4,1);
    expect(geometry.height).toBeGreaterThanOrEqual(80);expect(geometry.height).toBeLessThanOrEqual(88);
    const listen=row.locator('.listen-link'),label=`Listen to ${song.title} — opens in a new tab`;
    await expect(listen).toHaveAttribute('href',song.listen_url);await expect(listen).toHaveAttribute('target','_blank');await expect(listen).toHaveAttribute('rel','noopener noreferrer');await expect(listen).toHaveAttribute('aria-label',label);await expect(listen).toHaveAttribute('title',label);
    await expect(listen).toHaveCSS('width','40px');await expect(listen).toHaveCSS('height','40px');await expect(listen.locator('.listen-record-icon')).toHaveCount(1);await expect(row.locator('a:not(.listen-link)')).toHaveCount(0);
  }
  const baselineDelta=await page.locator('.pair-intro').evaluate(e=>{const bottoms=Array.from(e.children).map(c=>{const r=document.createRange();r.selectNodeContents(c);return r.getBoundingClientRect().bottom;});return Math.max(...bottoms)-Math.min(...bottoms);});expect(baselineDelta).toBeLessThan(1);
  await page.locator('.listen-link').first().focus();await page.keyboard.press('Tab');await expect(page.locator('.listen-link').nth(1)).toBeFocused();await expect(page.locator('.listen-link').nth(1)).toHaveCSS('outline-style','solid');
  await page.mouse.move(0,0);await page.locator('.songs-window').screenshot({path:`artifacts/movie2song-record-row-${info.project.name}.png`});
  await page.getByRole('radio',{name:'A',exact:true}).check();await page.getByRole('button',{name:'Next: feeling →'}).click();await page.getByRole('radio',{name:'B',exact:true}).check();await page.getByRole('button',{name:'Reveal comparison →'}).click();
  await expect(page.locator('.pair-reveal')).toBeVisible();await expect(page.locator('.human-dot')).toHaveCount(19);
  await page.locator('.songs-window').screenshot({path:`artifacts/movie2song-record-row-${info.project.name}-answered.png`});
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});

test('long bilingual titles wrap naturally without covering the external link',async({page},info)=>{
  await page.setViewportSize({width:info.project.name==='desktop'?1440:375,height:900});
  const data=JSON.parse(await readFile('public/movie2song/movie2song-preview.json','utf8'));
  for(const song of data.pair)song.title='帰ろう — A deliberately long song title for a local layout fixture';
  await page.route('**/movie2song/movie2song-preview.json',r=>r.fulfill({json:data}));await page.goto(route);await expect(page.locator('.pair-song')).toHaveCount(2);
  for(const row of await page.locator('.pair-song').all()){
    const metrics=await row.evaluate(e=>{const title=e.querySelector('h3')!,text=e.querySelector('.pair-song-copy')!.getBoundingClientRect(),link=e.querySelector('a')!.getBoundingClientRect();return {height:e.getBoundingClientRect().height,titleHeight:title.getBoundingClientRect().height,hidden:title.scrollHeight>title.clientHeight,textRight:text.right,linkLeft:link.left};});
    expect(metrics.hidden).toBe(false);expect(metrics.textRight).toBeLessThan(metrics.linkLeft);await expect(row.locator('h3')).toHaveCSS('font-size','16px');
    if(info.project.name==='mobile'){expect(metrics.titleHeight).toBeGreaterThan(20.8);expect(metrics.height).toBeGreaterThan(88);}
  }
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
});
