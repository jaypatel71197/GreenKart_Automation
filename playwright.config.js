// @ts-check
import { defineConfig, devices } from '@playwright/test';

const isCI = !!process.env.CI;
const resolvedRetries = Number(process.env.PLAYWRIGHT_RETRIES ?? (isCI ? 2 : 0));
const resolvedWorkers = process.env.PLAYWRIGHT_WORKERS
  ? Number(process.env.PLAYWRIGHT_WORKERS)
  : (isCI ? 2 : undefined);
const baseURL = process.env.BASE_URL ?? 'https://rahulshettyacademy.com/seleniumPractise/#/';
const isHeadless = process.env.HEADLESS ? process.env.HEADLESS === 'true' : false;
/** @type {import('@playwright/test').ReporterDescription} */
const allureReporter = [
  'allure-playwright',
  {
    detail: true,
    outputFolder: process.env.ALLURE_RESULTS_DIR ?? 'allure-results',
    suiteTitle: false,
  },
];

const desktopBrowserProjects = [
  {
    name: 'chromium-desktop',
    use: { ...devices['Desktop Chrome'] },
  },
  {
    name: 'firefox-desktop',
    use: { ...devices['Desktop Firefox'] },
  },
  {
    name: 'webkit-desktop',
    use: { ...devices['Desktop Safari'] },
  },
];

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
  testDir: './Tests',
  fullyParallel: true,
  forbidOnly: isCI,
  retries: resolvedRetries,
  workers: resolvedWorkers,
  timeout: Number(process.env.TEST_TIMEOUT ?? 30_000),
  reporter: [allureReporter],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    headless: isHeadless,
    video: isCI ? 'retain-on-failure' : 'off',
  },
  projects: desktopBrowserProjects,
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

