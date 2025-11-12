
import BasePage from '../base/basePage.js';
import { URLS } from '../../constants/urlConstants.js';

class VisaSearchPage extends BasePage {
  constructor(page) {
    super(page);
    this.visaUrl = URLS.VISA_SEARCH_PATH;
    this.locators = {
      navVisa: `a[href="${this.visaUrl}"]`,
      fromDrop: 'select.visa_from + span.select2.select2-container',
      fromInput: '.select2-search__field',
      toDrop: 'select.visa_to + span.select2',
      toInput: '.select2-search__field',
      selectHighlighted: '.select2-results__options',
      dateInput: '.dp.form-control',
      searchButton: 'button.search_button',
      error: '.form-error, .ant-form-item-explain-error, .error-text'
    };

    this.calendar = {
      panel: '.datepicker.dropdown-menu',
      monthLabel: 'th[class*="switch"], .ui-datepicker-title',
      next: '.datepicker-days th.next',
      prev: '.datepicker-days th.prev',
      day: "td.day:not(.disabled), .ui-datepicker-calendar td a:not(.ui-state-disabled)"
    };
  }

  async navigateToVisaPage() {
    await this.navigateToUrl(this.visaUrl);
  }

  async selectFromCountryOption(country) {
    await this.selectFromSearchableDropdown({
      openSelector: this.locators.fromDrop,
      inputSelector: this.locators.fromInput,
      optionSelector: this.locators.selectHighlighted,
      text: country
    });
  }

  async selectToCountryOption(country) {
    await this.selectFromSearchableDropdown({
      openSelector: this.locators.toDrop,
      inputSelector: this.locators.toInput,
      optionSelector: this.locators.selectHighlighted,
      text: country
    });
  }

  async enterTravelDateInInput(dateDDMMYYYY) {
    await this.ui.clearAndFill(this.locators.dateInput, dateDDMMYYYY);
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

  async clickOnSearchButton() {
    await this.ui.clickElement(this.locators.searchButton);
  }

  async isErrorMessageVisible(timeout = 5000) {
    return this.ui.isElementVisible(this.locators.error, timeout);
  }
}

export default VisaSearchPage;
