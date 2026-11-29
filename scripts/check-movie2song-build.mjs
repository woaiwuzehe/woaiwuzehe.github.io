// Run after build, with `npm.cmd run preview -- --host 127.0.0.1 --port 5175`.
import { chromium } from '@playwright/test';
import { readFile, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
const snapshot=JSON.parse(await readFile('dist/movie2song/movie2song-preview.json','utf8'));
const media=JSON.parse(await readFile('dist/movie2song/scene-media.json','utf8'));
for(const scene of snapshot.scenes){
  await access(`dist/movie2song/${media[scene.scene_id].path}`);
  assert.match(media[scene.scene_id].path,/\.png$/);
}
const browser=await chromium.launch({executablePath:'C:/Program Files/Google/Chrome/Application/chrome.exe'});
try{
  for(const viewport of [{width:1366,height:768},{width:390,height:844}]){
    const page=await browser.newPage({viewport});
    await page.goto('http://127.0.0.1:5175/projects/project-04');
    await page.waitForSelector('.scene-content img');
    for(const image of await page.locator('.scene-figure img').all()){
      await image.evaluate(image=>image.decode());
      assert.match(await image.getAttribute('src'),/\.png$/);
    }
    assert.equal(await page.locator('.scene-figure img[src$=".svg"]').count(),0);
    assert.equal(await page.locator('.pair-song').count(),2);
    const order=await page.locator('.pair-song').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-song-id')));
    for(let i=0;i<2;i++){
      if(i===1)await page.getByRole('button',{name:'Try the same songs on the next scene →'}).click();
      await page.locator('.scene-content img').evaluate(image=>image.decode());
      assert.deepEqual(await page.locator('.pair-song').evaluateAll(ns=>ns.map(n=>n.getAttribute('data-song-id'))),order);
      await page.getByRole('radio',{name:'A',exact:true}).check();
      await page.getByRole('button',{name:'Next: feeling →'}).click();
      assert.equal(await page.locator('.pair-reveal').count(),0);
      await page.getByRole('radio',{name:'B',exact:true}).check();
      await page.getByRole('button',{name:'Reveal comparison →'}).click();
      assert.equal(await page.locator('#comparison-title').textContent(),'How the model chose');
      assert.equal(await page.locator('.cross-scene-comparison').count(),i===0?0:1);
    }
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    await page.close();
  }
  console.log('Production verified: both scenes complete with stable A/B, gated live model results and a two-scene comparison; PNGs load and desktop/mobile have no horizontal overflow.');
} finally{await browser.close();}
