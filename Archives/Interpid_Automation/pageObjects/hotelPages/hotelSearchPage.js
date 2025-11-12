import BasePage from '../base/basePage.js';
import { URLS } from '../../constants/urlConstants.js';

class HotelsSearchPage extends BasePage {
  constructor(page) {
    super(page);
    this.hotelsUrl = URLS.HOTELS_SEARCH_PATH;
    this.locators = {
      navHotels: `a[href="${this.hotelsUrl}"]`,
      cityDropDown: '#select2-hotels_city-container',
      cityInput: '.select2-search.select2-search--dropdown>input',
      selectCityFromList: 'li.select2-results__option.select2-results__option--highlighted',
      checkInInput: '.checkin.form-control',
      checkOutInput: '.checkout.form-control',
      guestDropDown: '#.dropdown.dropdown-contain',
      guestsInput: '#guests',
      roomTypeSelect: '#roomType',
      searchButton: 'button.search_button',
      results: '.Hotels-container',
      viewMoreBtn: 'div.col-md-4',
      viewMoreCardTitle: 'h5.card-title',
      error: '.form-error, .ant-form-item-explain-error, .error-text',
      searchRoomsBtn: '.btn-lg.btn.btn-primary>span.ladda-label',
      bookNowRoomBtns: 'td:has(> input[name="payload"]) > button.btn.btn-primary.rounded-1.waves-effect',
      roomPlanName: 'td:has(> input[name="payload"]) > p.m-0',
      roomPlanPrice: 'td:has(> input[name="payload"]) > p.m-0 + p > strong.total-price',
      searchSummaryCity: 'strong.text-capitalize.mx-1',
      searchSummaryDates: 'span.title__fetched-time > small:nth-of-type(2)',
      resultCard: '.card--item.col-12.ng-scope',
      resultCardLocation: 'p > small.ng-binding',
      resultCardTitle: 'h5.card-title',
      hotelDetailHeading: 'div.h4.fw-bold.mb-0',
      hotelLocationHeading: 'span.text--overflow',
      hotelDetailCheckIn: '.checkin.form-control',
      hotelDetailCheckOut: '.checkout.form-control',
      travellersDropdown: 'a.dropdown-toggle.dropdown-btn.travellers',
      travellersAdultsText: 'input.qtyInput_hotels[name="adults"]',
      travellersChildrenText: 'input.qtyInput_hotels[name="childs"]',
      travellersRoomsText: 'input#hotels_rooms[name="roomInput"]',
      firstRoomPrice: "//p[@class='m-0']//small[contains(text(),'USD')]/following-sibling::strong[@class='total-price']",
      mostPopularCities: 'div.most--popular-hotels',
      popularCityOption: 'div.most--popular-hotels> div > div > strong'
    };
    this.calendar = {
      panel: '.datepicker.dropdown-menu',
      monthLabel: 'th[class*="switch"], .ui-datepicker-title',
      next: '.datepicker-days th.next, .ui-datepicker-next',
      prev: '.datepicker-days th.prev, .ui-datepicker-prev',
      day: 'td.day:not(.disabled), .ui-datepicker-calendar td a:not(.ui-state-disabled)'
    };
  }

  async navigateToHotelsPage() {
    await this.navigateToUrl(this.hotelsUrl);
  }
  async selectCity(cityName) {
  await this.page.click(this.locators.cityDropDown);
  await this.page.waitForSelector(this.locators.mostPopularCities, { state: 'visible', timeout: 5000 });
  const cityOptions = await this.page.$$(this.locators.popularCityOption);
  for (const option of cityOptions) {
    const optionText = (await option.textContent()).trim();
    const cityOnly = optionText.split(',')[0].trim().toLowerCase();
    if (cityOnly === cityName.toLowerCase()) {
      await option.click();
      return;
    }
  }
  throw new Error(`City "${cityName}" not found in Most Popular list`);
}
  async selectCityFromDropdown(city) {
    await this.selectFromSearchableDropdown({
      openSelector: this.locators.cityDropDown,
      inputSelector: this.locators.cityInput,
      optionSelector: this.locators.selectCityFromList,
      text: city
    });
  }

  async selectDate(checkInISO, checkOutISO) {
    await this.ui.pickDateByUI({
      openSelector: this.locators.checkInInput,
      calendarPanelSelector: this.calendar.panel,
      monthLabelSelector: this.calendar.monthLabel,
      nextSelector: this.calendar.next,
      prevSelector: this.calendar.prev,
      daySelector: this.calendar.day,
      date: checkInISO,
      panelPosition: 'first'
    });

    await this.page.waitForTimeout(500);
    const calendarPanel = this.page.locator(this.calendar.panel).last();
    if (!(await calendarPanel.isVisible())) {
      await this.ui.clickElement(this.locators.checkOutInput);
      await this.page.waitForTimeout(200);
    }

    await this.ui.pickDateByUI({
      calendarPanelSelector: this.calendar.panel,
      monthLabelSelector: this.calendar.monthLabel,
      nextSelector: this.calendar.next,
      prevSelector: this.calendar.prev,
      daySelector: this.calendar.day,
      date: checkOutISO,
      panelPosition: 'last'
    });
  }
async getTravellersDetails() {
  await this.ui.clickElement(this.locators.travellersDropdown);
  const adults = await this.page.locator(this.locators.travellersAdultsText).inputValue();
  const children = await this.page.locator(this.locators.travellersChildrenText).inputValue();
  const rooms = await this.page.locator(this.locators.travellersRoomsText).inputValue();
  return { adults, children, rooms };
}

  async clickOnSearchIcon() {
    await this.ui.clickElement(this.locators.searchButton);
  }

  async isHotelResultAvailable(timeout = 10000) {
    return this.ui.isElementVisible(this.locators.viewMoreBtn, timeout);
  }
 async clickOnViewMoreButton() {
  const firstBtn = this.page.locator(this.locators.viewMoreBtn).first();
  await firstBtn.click();
}
  async clickOnSearchButton() {
    await this.ui.clickElement(this.locators.searchRoomsBtn);
  }
  async clickOnBookNowButton() {
    const button = this.page.locator(this.locators.bookNowRoomBtns).first();
  await button.waitFor({ state: 'visible', timeout: 60000 });
    await button.click();
  }

  async isErrorMessageVisible(timeout = 5000) {
    return await this.ui.isElementVisible(this.locators.error, timeout);
  }
  async getErrorMessageText() { return this.getTrimmedText(this.locators.error); }

  async getSearchSummaryDetails() {
    const city = await this.getTrimmedText(this.locators.searchSummaryCity);
    const dates = await this.getTrimmedText(this.locators.searchSummaryDates);
    return { city, dates };
  }

  async getResultCount() {
    return this.page.locator(this.locators.resultCard).count();
  }

  async getResultLocations() {
    const locations = await this.page.locator(this.locators.resultCardLocation).allTextContents();
    return locations.map(text => text.trim()).filter(Boolean);
  }

  async getResultTitles() {
    const titles = await this.page.locator(this.locators.resultCardTitle).allTextContents();
    return titles.map(text => text.trim()).filter(Boolean);
  }

  async getCurrentSearchPath() {
    return this.ui.getCurrentUrl();
  }

  async getViewMoreHotelName() {
    return this.getTrimmedText(this.locators.viewMoreCardTitle);
  }

async getViewMoreHotelPrice() {
  const prices = await this.page.locator(this.locators.firstRoomPrice).allTextContents();
  return prices[0].trim();
}

  async getHotelDetailsHeading() {
    return this.getTrimmedText(this.locators.hotelDetailHeading);
  }

  async getHotelLocationHeading() {
    return this.getTrimmedText(this.locators.hotelLocationHeading);
  }

  async getHotelDetailsStayDates() {
    const [checkInLocator, checkOutLocator] = [
      this.page.locator(this.locators.hotelDetailCheckIn),
      this.page.locator(this.locators.hotelDetailCheckOut)
    ];
    await Promise.all([
      checkInLocator.waitFor({ state: 'visible' }),
      checkOutLocator.waitFor({ state: 'visible' })
    ]);
    const [checkIn, checkOut] = await Promise.all([
      checkInLocator.inputValue(),
      checkOutLocator.inputValue()
    ]);
    return { checkIn: (checkIn).trim(), checkOut: (checkOut).trim() };
  }
}

export default HotelsSearchPage;
