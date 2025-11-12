import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);

import VisaSearchPage from '../../pageObjects/visa/visaSearchPage.js';
import VisaSubmissionPage from '../../pageObjects/visa/visaSubmissionPage.js';
import VisaDataFactory from '../../dataFactories/VisaDataFactory.js';
import { URLS } from '../../constants/urlConstants.js';
import { TEXT } from '../../constants/textConstants.js';

test('Visa | Search and submit application successfully', async ({ page, log }) => {
  const searchPage = new VisaSearchPage(page);
  const submissionPage = new VisaSubmissionPage(page);

  log.info('Navigate to visa search page', { path: URLS.VISA_SEARCH_PATH });
  await searchPage.navigateToVisaPage();
  await expect(page).toHaveURL(new RegExp(URLS.VISA_SEARCH_PATH));

  const data = VisaDataFactory.getData();
  log.info('Select the details and click on search button');
  await searchPage.selectFromCountryOption(data.fromCountry);
  await searchPage.selectToCountryOption(data.toCountry);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();

  log.info('Verify submission page reflects search criteria');
  const submissionUrl = await submissionPage.getCurrentSubmissionPath();
  const normalizedDate = data.date.replace(/\//g, '-');
  expect(submissionUrl).toContain(normalizedDate);

  const formVisible = await submissionPage.isSubmissionFormVisible();
  expect(formVisible).toBeTruthy();
  const timerVisible = await submissionPage.isTimeRemainingVisible();
  expect(timerVisible).toBeTruthy();

  log.info('Fill visa application form and click on submit button');
  await submissionPage.fillVisaApplicationForm(data);
  await submissionPage.clickOnSubmitVisaButton();

  log.info('Validate successful submission message');
  const status = await submissionPage.getSubmissionConfirmationText();
  expect(status).toBe(TEXT.VISA_SUBMITTED_STATUS);

  const registrationInfo = await submissionPage.getRegistrationMessage();
  expect(registrationInfo.message.toLowerCase()).toContain(TEXT.VISA_REGISTRATION_NUMBER_MESSAGE);
});

test('Visa | Submission blocked when applicant details are missing', async ({ page, log }) => {
  const searchPage = new VisaSearchPage(page);
  const submissionPage = new VisaSubmissionPage(page);

  log.info('Navigate to visa search page', { path: URLS.VISA_SEARCH_PATH });
  await searchPage.navigateToVisaPage();
  await expect(page).toHaveURL(new RegExp(URLS.VISA_SEARCH_PATH));

  const data = VisaDataFactory.getData();
  log.info('Select the details and click on search button');
  await searchPage.selectFromCountryOption(data.fromCountry);
  await searchPage.selectToCountryOption(data.toCountry);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();

  log.info('Verify submission page shows expected details');
  const submissionUrl = await submissionPage.getCurrentSubmissionPath();
  const normalizedDate = data.date.replace(/\//g, '-');
  expect(submissionUrl).toContain(normalizedDate);

  const formVisible = await submissionPage.isSubmissionFormVisible();
  expect(formVisible).toBeTruthy();

  log.info('Attempt to submit without entering applicant details');
  await submissionPage.clickOnSubmitVisaButton();

  log.info('Confirm submission remains blocked');
  const currentUrl = await submissionPage.getCurrentSubmissionPath();
  expect(currentUrl).toBe(submissionUrl);
  const confirmationVisible = await submissionPage.isSubmissionConfirmationVisible();
  expect(confirmationVisible).toBeFalsy();
});
