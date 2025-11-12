
// utils/helpers/uiHelpers.js
export class AppHelper {

  constructor({ page, baseURL = '', timeout = 5000 } = {}) {
    this.page = page;
    this.baseURL = baseURL;
    this.timeout = timeout;
  }

  async waitForVisible(selector, timeout = this.timeout) {
    await this.page.waitForSelector(selector, { state: 'visible', timeout });
  }

  async isElementVisible(selector, timeout = this.timeout) {
    try {
      await this.page.waitForSelector(selector, { state: 'visible', timeout });
      return true;
    } catch {
      return false;
    }
  }

  async clearAndFill(selector, text) {
    await this.page.fill(selector, '');
    await this.page.fill(selector, text);
  }

  async getText(selector) {
    const value = await this.page.textContent(selector);
    return (value || '').trim();
  }

  async getAttribute(selector, attribute) {
    return await this.page.getAttribute(selector, attribute);
  }

  async getValue(selector) {
    return await this.getAttribute(selector, 'value');
  }

  async clickElement(selector) {
    await this.page.click(selector);
  }

  async selectDropdownByText(selector, text) {
    await this.page.selectOption(selector, { label: text });
  }

  async navigateTo(url) {
    await this.page.goto(url);
  }

  async waitForPageLoad() {
    await this.page.waitForLoadState('domcontentloaded');
  }

  async takeScreenshot(name) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${name}_${timestamp}.png`;
    await this.page.screenshot({ path: fileName, fullPage: true });
    return fileName;
  }

  async scrollToElement(selector) {
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  getCurrentUrl() {
    return this.page.url();
  }

  async getTitle() {
    return this.page.title();
  }
}
