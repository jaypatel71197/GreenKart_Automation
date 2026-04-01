// @ts-check
import { defineConfig, devices } from '@playwright/test';

<<<<<<< HEAD
=======
// Note: dotenv is loaded automatically by playwright-ai-reporter from .env file in project root

>>>>>>> 207a8376fdf1efa1ed8bab071c6a1feaf8c16ed1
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

<<<<<<< HEAD
=======
/** @type {import('@playwright/test').ReporterDescription} */
const aiReporter = [
  'playwright-ai-reporter',
  {
    // Test thresholds
    slowTestThreshold: 3,
    maxSlowTestsToShow: 5,
    timeoutWarningThreshold: 30,

    // Output
    outputDir: './test-results',
    showStackTrace: true,

    // ── AI-powered features ──
    generateFix: true,       // AI analyzes failures → saves fix suggestions to test-results/fixes/

    // ── Database (SQLite - stores test run history for analytics) ──
    publishToDB: true,       // Save every test run + results to SQLite DB

    // ── Third-party integrations ──
    createBug: false,        // Set true + configure BUG_TRACKER_PROVIDER to auto-create issues
    generatePR: true,        // Auto-create draft PRs on GitHub with AI-suggested fixes
    sendEmail: false,        // Set true + configure NOTIFICATION_PROVIDER for email alerts
  },
];

>>>>>>> 207a8376fdf1efa1ed8bab071c6a1feaf8c16ed1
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
<<<<<<< HEAD

/**
 * Read environment variables from file.
 * https://github.com/motdotla/dotenv
 */
// import dotenv from 'dotenv';
// import path from 'path';
// dotenv.config({ path: path.resolve(__dirname, '.env') });
=======
>>>>>>> 207a8376fdf1efa1ed8bab071c6a1feaf8c16ed1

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
<<<<<<< HEAD
  reporter: [allureReporter],
  use: {
    baseURL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    headless: isHeadless,
    video: isCI ? 'retain-on-failure' : 'off',
=======
  reporter: [allureReporter, aiReporter],
  use: {
    baseURL,
    trace: 'retain-on-failure',          // Capture traces for failed tests (used by AI analysis)
    screenshot: 'only-on-failure',       // Screenshots on failure (attached to HTML report)
    headless: isHeadless,
    video: 'retain-on-failure',          // Video on failure for debugging
>>>>>>> 207a8376fdf1efa1ed8bab071c6a1feaf8c16ed1
  },
  projects: desktopBrowserProjects,
  // webServer: {
  //   command: 'npm run start',
  //   url: 'http://localhost:3000',
  //   reuseExistingServer: !process.env.CI,
  // },
});

