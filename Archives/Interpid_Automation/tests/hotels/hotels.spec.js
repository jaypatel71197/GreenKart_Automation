import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);

import HotelsSearchPage from '../../pageObjects/hotelPages/hotelSearchPage.js';
import HotelsBookingPage from '../../pageObjects/hotelPages/HotelBookingPage.js';
import HotelsInvoicePage from '../../pageObjects/hotelPages/hotelInvoicePage.js';
import HotelDataFactory from '../../dataFactories/hotelDataFactory.js';
import { URLS } from '../../constants/urlConstants.js';
import { TEXT } from '../../constants/textConstants.js';

test('Hotels | Verify search results reflects search details', async ({ page, log }) => {
  const searchPage = new HotelsSearchPage(page);

  log.info('Navigate to hotels search page', { path: URLS.HOTELS_SEARCH_PATH });
  await searchPage.navigateToHotelsPage();
  await expect(page).toHaveURL(new RegExp(URLS.HOTELS_SEARCH_PATH));

  log.info('Enter valid hotel search details and click on search button');
  const data = HotelDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.checkIn, data.checkOut);
  await searchPage.clickOnSearchIcon();
  await page.waitForTimeout(13000);

  log.info('Verify search summary matches search details');
  const summary = await searchPage.getSearchSummaryDetails();
  const normalizedCheckIn = data.checkIn.replace(/\//g, '-');
  const normalizedCheckOut = data.checkOut.replace(/\//g, '-');
  const expectedCityFragment = data.city.split(',')[0].trim().toLowerCase();

  expect(summary.city?.toLowerCase()).toContain(expectedCityFragment);
  expect(summary.dates).toContain(normalizedCheckIn);
  expect(summary.dates).toContain(normalizedCheckOut);

  log.info('Verify search results count is greater than 0');
  const resultCount = await searchPage.getResultCount();
  expect(resultCount).toBeGreaterThan(0);

  log.info('Verify each result location matches search city');
  const hotelLocations = await searchPage.getResultLocations();
  hotelLocations.forEach(location => {
    expect(location.toLowerCase()).toContain(expectedCityFragment);
  });

  log.info('Verify URL contains search details');
  const currentUrl = await searchPage.getCurrentSearchPath();
  expect(currentUrl).toContain(normalizedCheckIn);
  expect(currentUrl).toContain(normalizedCheckOut);
});

test('Hotels | Booking fails with missing guest details', async ({ page, log }) => {
  const searchPage = new HotelsSearchPage(page);
  const bookingPage = new HotelsBookingPage(page);

  log.info('Navigate to hotels search page', { path: URLS.HOTELS_SEARCH_PATH });
  await searchPage.navigateToHotelsPage();

  log.info('Enter valid hotel search details and click on search button');
  const data = HotelDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.checkIn, data.checkOut);
  const travellersDetails = await searchPage.getTravellersDetails();
  await searchPage.clickOnSearchIcon();
  await page.waitForTimeout(13000);

  const normalizedCheckIn = data.checkIn.replace(/\//g, '-');
  const normalizedCheckOut = data.checkOut.replace(/\//g, '-');

  log.info('Capture selected hotel details from results');
  const selectedHotelName = await searchPage.getViewMoreHotelName();
  log.info('Open hotel details via view more');
  await searchPage.clickOnViewMoreButton();
  await page.waitForTimeout(3000);
  const selectedHotelPrice = await searchPage.getViewMoreHotelPrice();
  const selectedRoomType = await bookingPage.getRoomTypeText();
  const hotelLocations = await searchPage.getHotelLocationHeading();

  log.info('Verify hotel details match selected card');
  const hotelDetailsHeading = await searchPage.getHotelDetailsHeading();
  expect(hotelDetailsHeading.toLowerCase()).toContain(selectedHotelName.toLowerCase());
  const hotelStay = await searchPage.getHotelDetailsStayDates();
  expect(hotelStay.checkIn).toContain(normalizedCheckIn);
  expect(hotelStay.checkOut).toContain(normalizedCheckOut);

  log.info('Load available rooms and choose one to book');
  await searchPage.clickOnSearchButton();
  await searchPage.clickOnBookNowButton();

  log.info('Verify booking summary matches selected hotel');

  const bookingSummary = await bookingPage.getBookingSummary();
  
  expect(bookingSummary.hotelName.toLowerCase()).toContain(selectedHotelName.toLowerCase());
  expect(bookingSummary.checkIn).toContain(normalizedCheckIn);
  expect(bookingSummary.checkOut).toContain(normalizedCheckOut);
  expect(bookingSummary.roomType).toContain(selectedRoomType);
  expect(bookingSummary.price).toContain(selectedHotelPrice);
  expect(bookingSummary.adults).toContain(travellersDetails.adults);
  expect(bookingSummary.children).toContain(travellersDetails.children);
  expect(bookingSummary.roomsQnt).toContain(travellersDetails.rooms);
  expect(bookingSummary.subTotal).toContain(selectedHotelPrice);
  expect(bookingSummary.locations).toContain(hotelLocations);

  log.info('Accept terms without providing guest details');
  await bookingPage.clickOnAgreeToTermsCheckbox();

  log.info('Attempt to confirm booking without guest details');
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Validate missing guest details error message');
  const errorMsg = await bookingPage.getGuestDetailsErrorText();
  expect(errorMsg).toContain(TEXT.HOTEL_MISSING_GUEST_DETAILS_ERROR);
});

test('Hotels | Booking rejects invalid guest email', async ({ page, log }) => {
  const searchPage = new HotelsSearchPage(page);
  const bookingPage = new HotelsBookingPage(page);

  log.info('Navigate to hotels search page', { path: URLS.HOTELS_SEARCH_PATH });
  await searchPage.navigateToHotelsPage();

  log.info('Enter valid hotel search details and click on search button');
  const data = HotelDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.checkIn, data.checkOut);
  await searchPage.clickOnSearchIcon();
  await page.waitForTimeout(3000);

  const normalizedCheckIn = data.checkIn.replace(/\//g, '-');
  const normalizedCheckOut = data.checkOut.replace(/\//g, '-');

  log.info('Open hotel details and proceed to booking');
  const selectedHotelName = await searchPage.getViewMoreHotelName();
  await searchPage.clickOnViewMoreButton();
  await searchPage.clickOnSearchButton();
  await searchPage.clickOnBookNowButton();

  log.info('Verify booking summary matches selected hotel');
  const bookingSummary = await bookingPage.getBookingSummary();
  expect(bookingSummary.hotelName.toLowerCase()).toContain(selectedHotelName.toLowerCase());
  expect(bookingSummary.checkIn).toContain(normalizedCheckIn);
  expect(bookingSummary.checkOut).toContain(normalizedCheckOut);

  log.info('Submit guest form with invalid email');
  const invalidGuestData = { ...data, email: TEXT.HOTEL_INVALID_GUEST_EMAIL };
  await bookingPage.fillGuestDetailsForm(invalidGuestData);
  await bookingPage.clickOnAgreeToTermsCheckbox();
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Verify invalid guest email error message');
  const errorVisible = await bookingPage.isGuestDetailsErrorVisible();
  const errorMessage = await bookingPage.getEmailErrorText();
  expect(errorVisible).toBeTruthy();
  expect(errorMessage).toContain(TEXT.HOTEL_INVALID_GUEST_EMAIL_ERROR);
});

test('Hotels | Confirm booking button requires terms acceptance', async ({ page, log }) => {
  const searchPage = new HotelsSearchPage(page);
  const bookingPage = new HotelsBookingPage(page);

  log.info('Navigate to hotels search page', { path: URLS.HOTELS_SEARCH_PATH });
  await searchPage.navigateToHotelsPage();

  log.info('Enter valid hotel search details and click on search button');
  const data = HotelDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.checkIn, data.checkOut);
  await searchPage.clickOnSearchIcon();
  await page.waitForTimeout(3000);

  const normalizedCheckIn = data.checkIn.replace(/\//g, '-');
  const normalizedCheckOut = data.checkOut.replace(/\//g, '-');

  log.info('Open hotel details and proceed to booking');
  const selectedHotelName = await searchPage.getViewMoreHotelName();
  await searchPage.clickOnViewMoreButton();
  await searchPage.clickOnSearchButton();
  await searchPage.clickOnBookNowButton();

  log.info('Verify booking summary matches selected hotel');
  const bookingSummary = await bookingPage.getBookingSummary();
  expect(bookingSummary.hotelName.toLowerCase()).toContain(selectedHotelName.toLowerCase());
  expect(bookingSummary.checkIn).toContain(normalizedCheckIn);
  expect(bookingSummary.checkOut).toContain(normalizedCheckOut);

  log.info('Fill guest details without accepting terms');
  await bookingPage.fillGuestDetailsForm(data);
  const disabledBefore = await bookingPage.isDisabledConfirmButtonVisible();
  expect(disabledBefore).toBeTruthy();

  log.info('Accept terms to enable confirm booking button');
  await bookingPage.clickOnAgreeToTermsCheckbox();
  const disabledAfter = await bookingPage.isDisabledConfirmButtonVisible();
  expect(disabledAfter).toBeFalsy();

  log.info('Confirm booking and capture reference');
  await bookingPage.clickOnConfirmBookingButton();
  const reference = await bookingPage.getBookingReferenceText();
  expect(reference).toBeTruthy();
});

test('Hotels | Complete search and booking flow', async ({ page, log }) => {
  const searchPage = new HotelsSearchPage(page);
  const bookingPage = new HotelsBookingPage(page);
  const invoicePage = new HotelsInvoicePage(page);

  log.info('Navigate to hotels search page', { path: URLS.HOTELS_SEARCH_PATH });
  await searchPage.navigateToHotelsPage();

  log.info('Enter valid hotel search details and click on search button');
  const data = HotelDataFactory.getData();
  await searchPage.selectCity(data.city);
  await searchPage.selectDate(data.checkIn, data.checkOut);
  const travellersDetails = await searchPage.getTravellersDetails();
  await searchPage.clickOnSearchIcon();
  await page.waitForTimeout(3000);

  const normalizedCheckIn = data.checkIn.replace(/\//g, '-');
  const normalizedCheckOut = data.checkOut.replace(/\//g, '-');

  log.info('Get hotel details from search results and open details page');
  const selectedHotelName = await searchPage.getViewMoreHotelName();
  await searchPage.clickOnViewMoreButton();
  const hotelDetailsHeading = await searchPage.getHotelDetailsHeading();
  const selectedHotelPrice = await searchPage.getViewMoreHotelPrice();
  expect(hotelDetailsHeading.toLowerCase()).toContain(selectedHotelName.toLowerCase());

  log.info('Proceed to booking for selected hotel');
  await searchPage.clickOnSearchButton();
  const selectedRoomType = await bookingPage.getRoomTypeText();
  await searchPage.clickOnBookNowButton();

  log.info('Fill guest details form and confirm booking');
  await bookingPage.fillGuestDetailsForm(data);
  await bookingPage.clickOnAgreeToTermsCheckbox();
  await bookingPage.clickOnConfirmBookingButton();

  log.info('Verify invoice summary matches booking details');
  const ref = await bookingPage.getBookingReferenceText();
  const invoiceSummary = await invoicePage.getInvoiceSummary();
  expect(invoiceSummary.reference).toContain(ref);
  expect(invoiceSummary.hotelName.toLowerCase()).toContain(selectedHotelName.toLowerCase());
  expect(invoiceSummary.roomType).toContain(selectedRoomType);
  expect(invoiceSummary.roomQnt).toContain(travellersDetails.rooms);
  expect(invoiceSummary.price).toContain(selectedHotelPrice);
  expect(invoiceSummary.checkIn).toContain(normalizedCheckIn);
  expect(invoiceSummary.checkOut).toContain(normalizedCheckOut);
  const fullName = `${data.firstName} ${data.lastName}`.toLowerCase();
  expect(invoiceSummary.travellers.join(' ').toLowerCase()).toContain(fullName);
  expect(invoiceSummary.address).toContain(data.address);
  expect(invoiceSummary.contactNo).toContain(data.phone);
  expect(invoiceSummary.email).toContain(data.email);
  expect(invoiceSummary.paymentStatus.toLowerCase()).toContain(TEXT.INVOICE_PAYMENT_STATUS_UNPAID);
  expect(invoiceSummary.bookingStatus.toLowerCase()).toContain(TEXT.INVOICE_BOOKING_STATUS_PENDING);
});
