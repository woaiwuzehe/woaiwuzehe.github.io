import {defineConfig} from '@playwright/test';
import {readFileSync} from 'node:fs';
const {base}=JSON.parse(readFileSync('dist/deploy-meta.json','utf8'));
export default defineConfig({
  testDir:'./tests/pages',
  globalTeardown:'./tests/pages/teardown.ts',
  use:{baseURL:`http://127.0.0.1:5176${base}`,launchOptions:{executablePath:process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined}},
  projects:[{name:'desktop',use:{viewport:{width:1440,height:900}}},{name:'mobile',use:{viewport:{width:390,height:844},isMobile:true,hasTouch:true}}],
  webServer:{command:'node scripts/serve-pages.mjs',url:`http://127.0.0.1:5176${base}`,reuseExistingServer:false},
});
