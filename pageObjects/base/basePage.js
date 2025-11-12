
import { AppHelper } from '../../utils/helpers/uiHelpers.js';

export default class BasePage {
  constructor(page) {
    this.page = page;
    this.ui = new AppHelper({ page });
  }

  async navigateToUrl(url, options = {}) {
    await this.ui.navigateTo(url);
    if (options.waitForLoad) await this.ui.waitForPageLoad();
  }

  async getTrimmedText(selector) {
    return await this.ui.getText(selector);
  }
}
