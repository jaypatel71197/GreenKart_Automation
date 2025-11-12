import BasePage from '../base/basePage.js';
import { URLS } from '../../constants/urlConstants.js';

class ToursSearchPage extends BasePage {

  constructor(page) {
    super(page);
    this.toursUrl = URLS.TOURS_SEARCH_PATH;
    this.locators = {
      navTours: `a[href="${this.toursUrl}"]`,
      cityDropDown: '#select2-tours_city-container',
      cityInput: '.select2-search.select2-search--dropdown>input',
      selectCityFromList: 'li.select2-results__option.select2-results__option--highlighted',
      dateInput: '.dp.form-control',
      travellersOpen: '.dropdown.dropdown-contain',
      adultsValue: '[id=tours_adults]',
      childrenValue: '[id=tours_child]',
      adultsPlus: '.qtyBtn.d-flex.align-items-center:has(input#tours_adults) > .qtyInc',
      adultsMinus: '.qtyBtn.d-flex.align-items-center:has(input#tours_adults) > .qtyDec',
      childrenPlus: '.qtyBtn.d-flex.align-items-center:has(input#tours_child) > .qtyInc',
      childrenMinus: '.qtyBtn.d-flex.align-items-center:has(input#tours_child) > .qtyDec',
      searchButton: 'button.search_button.btn-primary.btn-full',
      results: '.tour-result-card, .row.g-3.append_template [class*=card], .row.g-3.append_template [class*=result]',
      error: '.form-error, .ant-form-item-explain-error, .error-text',
      viewMoreBtn: 'a[class*="fadeout"][class*="btn-primary"][class*="waves-effect"]',
      bookNowBtn: '.btn-box.pt-2',
      resultCard: '.card-text.h5.text-end > strong',
      resultCardTitle: '.row.g-3.append_template .card-title, .tour-result-card .card-title',
      resultCardLocation: 'p.card-text.text-capitalize.mb-0> small',
      mostPopularCities: 'div.most--popular-tours',
      popularCityOption: 'div.most--popular-tours> div > div > strong'
    };

    this.calendar = {
      panel: '.datepicker.dropdown-menu',
      monthLabel: 'th[class*="switch"], .ui-datepicker-title',
      next: '.datepicker-days th.next',
      prev: '.datepicker-days th.prev',
      day: "td.day:not(.disabled), .ui-datepicker-calendar td a:not(.ui-state-disabled)"
    };
  }
  async navigateToToursPage() {
    await this.navigateToUrl(this.toursUrl);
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
  async selectDate(dateDDMMYYYY) {
    const [dd, mm, yyyy] = dateDDMMYYYY.split('/');
    await this.ui.pickDateByUI({
      openSelector: this.locators.dateInput,
      calendarPanelSelector: this.calendar.panel,
      monthLabelSelector: this.calendar.monthLabel,
      nextSelector: this.calendar.next,
      prevSelector: this.calendar.prev,
      daySelector: this.calendar.day,
      date: `${yyyy}-${mm}-${dd}`
    });
  }
  async addTravellersCount(adults, children) {
    await this.ui.clickElement(this.locators.travellersOpen);
  const curA = Number((await this.ui.getValue(this.locators.adultsValue)).trim()) || 0;
  const curC = Number((await this.ui.getValue(this.locators.childrenValue)).trim()) || 0;
    for (let i = 0; i < Math.max(0, adults - curA); i++) await this.ui.clickElement(this.locators.adultsPlus);
    for (let i = 0; i < Math.max(0, curA - adults); i++) await this.ui.clickElement(this.locators.adultsMinus);
    for (let i = 0; i < Math.max(0, children - curC); i++) await this.ui.clickElement(this.locators.childrenPlus);
    for (let i = 0; i < Math.max(0, curC - children); i++) await this.ui.clickElement(this.locators.childrenMinus);
    await this.page.keyboard.press('Escape');
  }
async getSelectedTravellers() {
  await this.ui.clickElement(this.locators.travellersOpen);
  const [adultsRaw, childrenRaw] = await Promise.all([
    this.page.locator(this.locators.adultsValue).inputValue(),
    this.page.locator(this.locators.childrenValue).inputValue()
  ]);
  await this.page.keyboard.press('Escape');
  return {
    adults: Number((adultsRaw).trim()),
    children: Number((childrenRaw).trim())
  };
}
  async clickOnSearchButton() { await this.ui.clickElement(this.locators.searchButton); }
  async isToursResultsVisible(timeout = 15000) { return this.ui.isElementVisible(this.locators.results, timeout); }
  async isErrorMessageVisible(timeout = 5000) { return this.ui.isElementVisible(this.locators.error, timeout); }
  async getErrorMessageText() { return this.getTrimmedText(this.locators.error); }

  async getSearchSummary() {
    const city = await this.getTrimmedText(this.locators.cityDropDown);
    const dateRaw = await this.page.locator(this.locators.dateInput).inputValue();
    const travellers = await this.getSelectedTravellers();
    return {
      city,
      date: (dateRaw).trim(),
      ...travellers
    };
  }

  async getResultSummary() {
    const card = this.page.locator(this.locators.resultCard).first();
    await card.waitFor({ state: 'visible', timeout: this.timeout });
    const title = (await this.page.locator(this.locators.resultCardTitle).first().innerText()).trim();
    const location = (await this.page.locator(this.locators.resultCardLocation).first().innerText()).trim();
    const price = (await card.innerText()).trim();
    return { title, location, price };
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

  async clickonViewMoreButton(page) {
    const trigger = this.page.locator(this.locators.viewMoreBtn).first();
    await trigger.waitFor({ state: 'visible', timeout: 10000 });
    const [newTab] = await Promise.all([
      page.context().waitForEvent('page'),
      trigger.click()
    ]);
    await newTab.bringToFront();
    await newTab.waitForLoadState('domcontentloaded');
    return newTab;
  }

  async clickonBookNowButton(targetPage = this.page) {
    const btn = targetPage.locator(this.locators.bookNowBtn);
    await btn.waitFor({ state: 'visible', timeout: 15000 });
    await btn.click();
  }
}

export default ToursSearchPage;
