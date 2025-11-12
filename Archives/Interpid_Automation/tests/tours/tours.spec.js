import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);

import ToursSearchPage from '../../pageObjects/tours/ToursSearchPage.js';
import ToursDetailsPage from '../../pageObjects/tours/ToursDetailsPage.js';
import ToursBookingPage from '../../pageObjects/tours/toursBookingPage.js';
import ToursInvoicePage from '../../pageObjects/tours/toursInvoicePage.js';
import TourDataFactory from '../../dataFactories/tourDataFactory.js';
import { URLS } from '../../constants/urlConstants.js';
import { TEXT } from '../../constants/textConstants.js';

test('Tours | Verify search results reflects search details', async ({ page, log }) => {
  const searchPage = new ToursSearchPage(page);

  log.info('Navigate to tours search page', { path: URLS.TOURS_SEARCH_PATH });
  await searchPage.navigateToToursPage();

  log.info('Enter valid tour search details and click on search button');
  const data = TourDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();
  await page.waitForTimeout(2000);

  log.info('Verify search summary matches search details');
  const summary = await searchPage.getSearchSummary();
  const normalizedCity = data.city.split(',')[0].trim().toLowerCase();
  const normalizedDate = data.date.replace(/\//g, '-');

  expect(summary.city.toLowerCase()).toContain(normalizedCity);
  expect(summary.date.replace(/\s/g, '')).toContain(normalizedDate);

  log.info('Verify search results count is greater than 0');
  const resultCount = await searchPage.getResultCount();
  expect(resultCount).toBeGreaterThan(0);

  log.info('Verify each result location matches search city');
  const locations = await searchPage.getResultLocations();
  locations.forEach(location => {
    expect(location.toLowerCase()).toContain(normalizedCity);
  });

  log.info('Verify URL contains search details');
  const currentUrl = await searchPage.getCurrentSearchPath();
  expect(currentUrl.toLowerCase()).toContain(normalizedCity.replace(/\s+/g, '-'));
  expect(currentUrl).toContain(normalizedDate);
});

test('Tours | Verify user can not book without guests details', async ({ page, log }) => {
  const searchPage = new ToursSearchPage(page);

  log.info('Navigate to tours search page');
  await searchPage.navigateToToursPage();

  log.info('Enter valid tour search details and click on search button');
  const data = TourDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.date);
  const travellers = await searchPage.getSelectedTravellers();
  await searchPage.clickOnSearchButton();
  await page.waitForTimeout(2000);

  const normalizedDate = data.date.replace(/\//g, '-');

  log.info('Get tour details from search results');
  const firstTour = await searchPage.getResultSummary();

  log.info('Click on view more button');
  const detailsTab = await searchPage.clickonViewMoreButton(page);
  const detailsPage = new ToursDetailsPage(detailsTab);

  log.info('Verify tour details match selected card');
  const detailOverview = await detailsPage.getOverview();
  const travellersDetails = await detailsPage.getTravellersDetails();
  expect((detailOverview.title).toLowerCase()).toContain(firstTour.title.toLowerCase());
  const normalizedCardPrice = firstTour.price.replace(/\s/g, '');
  const normalizedDetailPrice = (detailOverview.price).replace(/\s/g, '');
  expect(normalizedDetailPrice).toContain(normalizedCardPrice);
  expect(travellersDetails.adults).toBe(travellers.adults);
  expect(travellersDetails.children).toBe(travellers.children);

  log.info('Click on book now button');
  await detailsPage.clickBookNowButton();
  const bookingPage = new ToursBookingPage(detailsTab);

  log.info('Verify booking summary matches selected tour');
  const bookingSummary = await bookingPage.getBookingSummary();
  expect((bookingSummary.title).toLowerCase()).toContain(firstTour.title.toLowerCase());
  const normalizedBookingPrice = (bookingSummary.price).replace(/\s/g, '');
  expect(normalizedBookingPrice).toContain(normalizedCardPrice);
  expect((bookingSummary.date).replace(/\s/g, '')).toContain(normalizedDate);
  expect(bookingSummary.adults).toBe(travellers.adults);
  expect(bookingSummary.children).toBe(travellers.children);

  log.info('Try booking without guests');
  await bookingPage.clickOnAgreeToTermsCheckbox();
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Check guest error');
  const isError = await bookingPage.isErrorMessageVisible();
  expect(isError).toBeTruthy();

  log.info('Guest error message');
  const errorText = await bookingPage.getErrorMessageText();
  expect(errorText).toContain(TEXT.TOURS_MISSING_GUEST_DETAILS_ERROR);
});

test('Tours | Booking rejects invalid guest email', async ({ page, log }) => {
  const searchPage = new ToursSearchPage(page);

  log.info('Navigate to tours search page');
  await searchPage.navigateToToursPage();

  log.info('Enter valid tour search details and click on search button');
  const data = TourDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();
  await page.waitForTimeout(2000);

  log.info('Click on view more button');
  const detailsTab = await searchPage.clickonViewMoreButton(page);
  const detailsPage = new ToursDetailsPage(detailsTab);

  log.info('Click on book now button');
  await detailsPage.clickBookNowButton();
  const bookingPage = new ToursBookingPage(detailsTab);

  log.info('Fill guest details form with invalid email and attempt to book');
  await bookingPage.fillGuestDetailsForm({ ...data, email: TEXT.TOURS_INVALID_GUEST_EMAIL });
  await bookingPage.clickOnAgreeToTermsCheckbox();
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Check guest email error');
  const errorText = await bookingPage.getErrorMessageText();
  expect(errorText).toContain(TEXT.TOURS_INVALID_GUEST_EMAIL_ERROR);
});

test('Tours | Confirm booking button requires terms acceptance', async ({ page, log }) => {
  const searchPage = new ToursSearchPage(page);

  log.info('Navigate to tours search page');
  await searchPage.navigateToToursPage();

  log.info('Enter valid tour search details and click on search button');
  const data = TourDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();
  await page.waitForTimeout(2000);

  log.info('Click on view more button');
  const detailsTab = await searchPage.clickonViewMoreButton(page);
  const detailsPage = new ToursDetailsPage(detailsTab);

  log.info('Click on book now button');
  await detailsPage.clickBookNowButton();
  const bookingPage = new ToursBookingPage(detailsTab);

  log.info('Fill guest details form');
  await bookingPage.fillGuestDetailsForm(data);

  log.info('Verify confirm booking button is disabled before accepting terms');
  const disabledBefore = await bookingPage.isDisabledConfirmButtonVisible();
  expect(disabledBefore).toBeTruthy();

  log.info('Click on agree to terms checkbox');
  await bookingPage.clickOnAgreeToTermsCheckbox();

  log.info('Verify confirm booking button is enabled after accepting terms');
  const disabledAfter = await bookingPage.isDisabledConfirmButtonVisible();
  expect(disabledAfter).toBeFalsy();

  log.info('Click on confirm booking button');
  await bookingPage.clickOnConfirmBookingButton();
  const reference = await bookingPage.getBookingReferenceText();
  expect(reference).toBeTruthy();
});

test('Tours | Complete search and booking flow', async ({ page, log }) => {
  const searchPage = new ToursSearchPage(page);

  log.info('Navigate to tours search page');
  await searchPage.navigateToToursPage();

  log.info('Enter valid tour search details and click on search button');
  const data = TourDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.date);
  await searchPage.clickOnSearchButton();
  await page.waitForTimeout(2000);

  log.info('Get tour details from search results');
  const firstTour = await searchPage.getResultSummary();
  const detailsTab = await searchPage.clickonViewMoreButton(page);
  const detailsPage = new ToursDetailsPage(detailsTab);
  const overview = await detailsPage.getOverview();

  log.info('Click on book now button');
  await detailsPage.clickBookNowButton();
  const bookingPage = new ToursBookingPage(detailsTab);

  log.info('Fill guest details form and complete booking');
  await bookingPage.fillGuestDetailsForm(data);
  await bookingPage.clickOnAgreeToTermsCheckbox();
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Verify invoice details match booking and guest details');
  const invoicePage = new ToursInvoicePage(detailsTab);
  const invoiceSummary = await invoicePage.getInvoiceSummary();

  expect(overview.title.toLowerCase()).toContain(firstTour.title.toLowerCase());
  expect(invoiceSummary.tourName.toLowerCase()).toContain(firstTour.title.toLowerCase());
  expect(invoiceSummary.customer.email.toLowerCase()).toBe(data.email.toLowerCase());
  expect(invoiceSummary.customer.phone.replace(/[^0-9]/g, '')).toContain(data.phone.replace(/[^0-9]/g, ''));
  expect(invoiceSummary.paymentStatus.toLowerCase()).toContain(TEXT.INVOICE_PAYMENT_STATUS_UNPAID);
  expect(invoiceSummary.bookingStatus.toLowerCase()).toContain(TEXT.INVOICE_BOOKING_STATUS_PENDING);
  expect(invoiceSummary.price.replace(/\s/g, '')).toContain((overview.price.replace(/\s/g, '').split('.')[0]));
});


