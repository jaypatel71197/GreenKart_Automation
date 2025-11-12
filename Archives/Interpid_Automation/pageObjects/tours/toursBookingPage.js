import BasePage from '../base/basePage.js';
class ToursBookingPage extends BasePage {

  constructor(page) {
    super(page);
    this.locators = {
      firstName: 'input#p-first-name',
      lastName: 'input#p-last-name',
      email: 'input#p-email',
      phone: 'input#p-phone',
      address: 'input#p-address',
      confirmBtn: '#booking',
      agreeTermsCheckbox: '#agreechb',
      bookingRef: 'table thead.bg-light ~ tbody tr th:nth-child(2)',
      bookingSummaryTitle: 'h3.card-title.fw-bold.text-white',
      bookingSummaryDate: "//li[span[text()='Date:']]",
      bookingSummaryPrice: "//li[span[text()='Total Price:']]",
      errorSelector: 'div#p-email-error',
      disabledConfirmBtn: 'button#booking[disabled]',
      adultCount: "//li[span[text()='Adults:']]",
      childCount: "//li[span[text()='Childs:']]"
    };
  }
  async fillGuestDetailsForm({ firstName, lastName, email, phone, address }) {
    await this.ui.clickElement(this.locators.firstName);
    await this.ui.clearAndFill(this.locators.firstName, firstName);
    await this.ui.clickElement(this.locators.lastName);
    await this.ui.clearAndFill(this.locators.lastName, lastName);
    await this.ui.clickElement(this.locators.email);
    await this.ui.clearAndFill(this.locators.email, email);
    await this.ui.clickElement(this.locators.phone);
    await this.ui.clearAndFill(this.locators.phone, phone);
    await this.ui.clickElement(this.locators.address);
    await this.ui.clearAndFill(this.locators.address, address);
  }
  async clickOnAgreeToTermsCheckbox() {
    const checkbox = this.page.locator(this.locators.agreeTermsCheckbox);
    await checkbox.scrollIntoViewIfNeeded();
    await this.page.waitForTimeout(3000);
    await checkbox.click();
  }
  async clickOnConfirmBookingButton() {
    await this.ui.clickElement(this.locators.confirmBtn);
  }
  async getBookingSummary() {
    const [titleRaw, dateRaw, priceRaw, adultCount, childCount ] = await Promise.all([
      this.page.locator(this.locators.bookingSummaryTitle).innerText(),
  this.page.locator(this.locators.bookingSummaryDate).innerText(),
  this.page.locator(this.locators.bookingSummaryPrice).innerText(),
  this.page.locator(this.locators.adultCount).innerText(),
  this.page.locator(this.locators.childCount).innerText()
    ]);
      return {
        title: (titleRaw).trim(),
        date: (dateRaw ).trim(),
        price: (priceRaw).trim(),
        adults: Number(adultCount.replace(/[^0-9]/g, '').trim()),
        children: Number(childCount.replace(/[^0-9]/g, '').trim())
      };
  }
  async getBookingReferenceText() {
    await this.page.locator(this.locators.bookingRef).waitFor({ state: 'visible', timeout: 15000 });
    return this.getTrimmedText(this.locators.bookingRef);
  }
  async isErrorMessageVisible(timeout = 5000) {
    const errorLocator = this.locators.errorSelector;
    return await this.ui.isElementVisible(errorLocator, timeout);
  }
  async isDisabledConfirmButtonVisible(timeout = 2000) {
    return this.ui.isElementVisible(this.locators.disabledConfirmBtn, timeout);
  }
  async getErrorMessageText() {
    return this.getTrimmedText(this.locators.errorSelector);
  }
}

export default ToursBookingPage;
