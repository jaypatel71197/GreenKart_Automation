import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomeNavigationPage from '../../pageObjects/homePages/HomeNavigationPage.js';
import { TEXT } from '../../constants/textConstants.js';

const normalize = value => (value || '').toLowerCase();

test('Hotel | Home navigation links show correct headings', async ({ page, log }) => {
  const homePage = new HomeNavigationPage(page);

  log.info('Navigate to home page');
  await homePage.navigateToHome();

  log.info('Click on flights option');
  await homePage.clickOnFlightsOption();
  log.info('Verify flights page opened');
  expect(normalize(await homePage.getPageHeading())).toBe(normalize(TEXT.HOME_HEADING_FLIGHTS));

  log.info('Click on hotels option');
  await homePage.clickOnHotelsOption();
  log.info('Verify hotels page opened');
  expect(normalize(await homePage.getPageHeading())).toBe(normalize(TEXT.HOME_HEADING_HOTELS));

  log.info('Click on tours option');
  await homePage.clickOnToursOption();
  log.info('Verify tours page opened');
  expect(normalize(await homePage.getPageHeading())).toBe(normalize(TEXT.HOME_HEADING_TOURS));

  log.info('Click on visa option');
  await homePage.clickOnVisaOption();
  log.info('Verify visa page opened');
  expect(normalize(await homePage.getPageHeading())).toBe(normalize(TEXT.HOME_HEADING_VISA));

  log.info('Click on cars option');
  await homePage.clickOnCarsOption();
  log.info('Verify cars page opened');
  expect(normalize(await homePage.getPageHeading())).toBe(normalize(TEXT.HOME_HEADING_CARS));

  log.info('Click on blog option');
  await homePage.clickOnBlogOption();
  log.info('Verify blog page opened');
  expect(normalize(await homePage.getBlogPageHeading())).toBe(normalize(TEXT.HOME_HEADING_BLOG));
});
