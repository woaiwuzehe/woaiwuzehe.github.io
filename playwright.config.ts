import { defineConfig } from '@playwright/test';
export default defineConfig({
  testDir: './tests',
  testIgnore: '**/pages/**',
  use: { baseURL: process.env.PLAYWRIGHT_BASE_URL || 'http://localhost:5173', launchOptions: { executablePath: process.platform==='win32'?'C:/Program Files/Google/Chrome/Application/chrome.exe':undefined } },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
