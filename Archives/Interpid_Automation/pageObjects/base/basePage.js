import AppHelper from '../../utils/helpers/uiHelpers.js';

export default class BasePage {
  constructor(page) {
    this.page = page;
    this.ui = new AppHelper({ page: this.page });
  }

  get baseURL() {
    return this.ui.baseURL;
  }

  get timeout() {
    return this.ui.defaultTimeout;
  }

  async navigateToUrl(url, options = {}) {
    const { waitForLoad = true } = options;
    await this.ui.navigateTo(url);
    if (waitForLoad) await this.ui.waitForPageLoad();
  }

  async selectFromSearchableDropdown({ openSelector, inputSelector, optionSelector, text }) {
    await this.ui.clickElement(openSelector);
    await this.ui.clearAndFill(inputSelector, text);
    const option = this.page.locator(optionSelector).first();
    await option.waitFor({ state: 'visible', timeout: this.timeout });
    await option.click();
  }

  async getTrimmedText(selector) {
    const value = await this.ui.getText(selector);
    return (value).trim();
  }
}
