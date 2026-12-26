import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'browser',
  outputDir: 'temp/browser',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: 0,
  reporter: 'list',
  use: {
    baseURL: 'http://localhost:5199',
    locale: 'pt-BR',
    launchOptions: { executablePath: process.env.CHROME_PATH_TESTS || undefined },
  },
  projects: [
    { name: 'celular', use: { viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true } },
    { name: 'celular-deitado', use: { viewport: { width: 844, height: 390 }, hasTouch: true, isMobile: true } },
    { name: 'computador', use: { viewport: { width: 1280, height: 800 } } },
  ],
  webServer: { command: 'npm run gallery', url: 'http://localhost:5199', reuseExistingServer: !process.env.CI },
});
