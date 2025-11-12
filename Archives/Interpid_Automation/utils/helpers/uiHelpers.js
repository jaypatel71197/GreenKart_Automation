import path from 'path';
import runtimeConfig from '../../config/runtimeConfig.js';

class AppHelper {
  constructor({ page, baseURL, timeout } = {}) {
    this.page = page;
    this.baseURL = baseURL ?? runtimeConfig.baseURL;
    const resolvedTimeout = typeof timeout === 'number' ? timeout : runtimeConfig.timeout;
    this.defaultTimeout = resolvedTimeout;
  }

  static resolveUrl(baseURL, url = '') {
    if (!url) {
      return baseURL;
    }
    return url.startsWith('http') ? url : `${baseURL}${url}`;
  }

  static toDate(input) {
    if (input instanceof Date) {
      return new Date(input.getFullYear(), input.getMonth(), input.getDate());
    }

    const value = String(input ?? '').trim();
    const isoMatch = /^\d{4}-\d{2}-\d{2}$/.exec(value);
    if (isoMatch) {
      const [year, month, day] = value.split('-').map(Number);
      return new Date(year, month - 1, day);
    }

    const euroMatch = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec(value);
    if (euroMatch) {
      const [day, month, year] = euroMatch.slice(1).map(Number);
      return new Date(year, month - 1, day);
    }

    const parsed = new Date(value);
    if (!Number.isNaN(parsed.valueOf())) {
      return new Date(parsed.getFullYear(), parsed.getMonth(), parsed.getDate());
    }

    throw new Error(`Invalid date input: ${input}`);
  }

  static addDays(baseDate, offsetDays = 0) {
    const result = new Date(baseDate);
    result.setDate(result.getDate() + Number(offsetDays || 0));
    return result;
  }

  static getRandomItem(arr, context = 'getRandomItem') {
    if (!Array.isArray(arr) || arr.length === 0) {
      throw new Error(`${context} expects a non-empty array.`);
    }
    return arr[Math.floor(Math.random() * arr.length)];
  }

  static futureIsoDate(offsetDays = 0) {
    return AppHelper.addDays(new Date(), offsetDays).toISOString().split('T')[0];
  }

  static futureDayMonthYearDate(offsetDays = 0) {
    const date = AppHelper.addDays(new Date(), offsetDays);
    const day = String(date.getDate()).padStart(2, '0');
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const year = String(date.getFullYear());
    return `${day}/${month}/${year}`;
  }

  static getMonthDiff(fromDate, toDate) {
    return (toDate.getFullYear() - fromDate.getFullYear()) * 12 + (toDate.getMonth() - fromDate.getMonth());
  }

  resolveTimeout(customTimeout) {
    return typeof customTimeout === 'number' ? customTimeout : this.defaultTimeout;
  }

  ensurePage(methodName) {
    if (!this.page) {
      throw new Error(`${methodName} requires a Playwright page instance.`);
    }
  }

  async navigateTo(url = '') {
    this.ensurePage('navigateTo');
    const target = AppHelper.resolveUrl(this.baseURL, url);
    await this.page.goto(target);
  }

  async waitForPageLoad(customTimeout) {
    this.ensurePage('waitForPageLoad');
    await this.page.waitForLoadState('networkidle', { timeout: this.resolveTimeout(customTimeout) });
  }

  async waitForElement(selector, customTimeout) {
    this.ensurePage('waitForElement');
    await this.page.waitForSelector(selector, {
      state: 'visible',
      timeout: this.resolveTimeout(customTimeout)
    });
  }

  async clickElement(selector, customTimeout) {
    this.ensurePage('clickElement');
    await this.page.click(selector, { timeout: this.resolveTimeout(customTimeout) });
  }

  async fillInput(selector, text) {
    this.ensurePage('fillInput');
    await this.page.fill(selector, text);
  }

  async clearAndFill(selector, text) {
    this.ensurePage('clearAndFill');
    await this.page.fill(selector, '');
    await this.page.fill(selector, text);
  }

  async typeText(selector, text) {
    this.ensurePage('typeText');
    await this.page.type(selector, text);
  }

  async isElementVisible(selector, customTimeout) {
    this.ensurePage('isElementVisible');
    try {
      await this.page.waitForSelector(selector, {
        state: 'visible',
        timeout: this.resolveTimeout(customTimeout)
      });
      return true;
    } catch {
      return false;
    }
  }

  async isElementEnabled(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    return this.page.isEnabled(selector);
  }

  async isElementChecked(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    return this.page.isChecked(selector);
  }

  async getText(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    return this.page.textContent(selector);
  }

  async getAttribute(selector, attribute, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    return this.page.getAttribute(selector, attribute);
  }

  async getValue(selector, customTimeout) {
    return this.getAttribute(selector, 'value', customTimeout);
  }

  async getElementClasses(selector, customTimeout) {
    const classes = await this.getAttribute(selector, 'class', customTimeout);
    return classes ? classes.split(' ') : [];
  }

  async selectDropdownByText(selector, text) {
    this.ensurePage('selectDropdownByText');
    await this.page.selectOption(selector, { label: text });
  }

  async selectDropdownByValue(selector, value) {
    this.ensurePage('selectDropdownByValue');
    await this.page.selectOption(selector, { value });
  }

  async checkCheckbox(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    if (!(await this.page.isChecked(selector))) {
      await this.page.check(selector);
    }
  }

  async uncheckCheckbox(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    if (await this.page.isChecked(selector)) {
      await this.page.uncheck(selector);
    }
  }

  async waitForUrl(urlPattern, customTimeout) {
    this.ensurePage('waitForUrl');
    await this.page.waitForURL(urlPattern, { timeout: this.resolveTimeout(customTimeout) });
  }

  async takeScreenshot(name) {
    this.ensurePage('takeScreenshot');
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    const fileName = `${name}_${timestamp}.png`;
    await this.page.screenshot({
      path: path.join('reports', 'screenshots', fileName),
      fullPage: true
    });
    return fileName;
  }

  getCurrentUrl() {
    this.ensurePage('getCurrentUrl');
    return this.page.url();
  }

  async getTitle() {
    this.ensurePage('getTitle');
    return this.page.title();
  }

  async refresh(customTimeout) {
    this.ensurePage('refresh');
    await this.page.reload();
    await this.waitForPageLoad(this.resolveTimeout(customTimeout));
  }

  async scrollToElement(selector) {
    this.ensurePage('scrollToElement');
    await this.page.locator(selector).scrollIntoViewIfNeeded();
  }

  async scrollToTop() {
    this.ensurePage('scrollToTop');
    await this.page.evaluate(() => window.scrollTo(0, 0));
  }

  async focusElement(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    await this.page.focus(selector);
  }

  async hoverElement(selector, customTimeout) {
    await this.waitForElement(selector, customTimeout);
    await this.page.hover(selector);
  }

  async pressKey(key) {
    this.ensurePage('pressKey');
    await this.page.keyboard.press(key);
  }

  async pickDateByUI({
    openSelector,
    calendarPanelSelector,
    monthLabelSelector,
    nextSelector,
    prevSelector,
    daySelector,
    date,
    panelPosition = 'first',
    timeout
  }) {
    this.ensurePage('pickDateByUI');
    const targetDate = AppHelper.toDate(date);
    const resolvedTimeout = this.resolveTimeout(timeout);

    if (openSelector) {
      await this.clickElement(openSelector, resolvedTimeout);
    }

    await this.page.waitForTimeout(200);

    const panelLocator = panelPosition === 'last'
      ? this.page.locator(calendarPanelSelector).last()
      : this.page.locator(calendarPanelSelector).first();

    await panelLocator.waitFor({ state: 'visible', timeout: resolvedTimeout });

    const monthLocator = panelLocator.locator(monthLabelSelector).filter({
      hasText: /\b(January|February|March|April|May|June|July|August|September|October|November|December)\b \d{4}/
    });

    await monthLocator.first().waitFor({ state: 'visible', timeout: resolvedTimeout });

    let labelText = (await monthLocator.first().textContent() || '').trim();
    let current = new Date(`1 ${labelText}`);
    if (Number.isNaN(current.valueOf())) {
      throw new Error(`Cannot parse month label: "${labelText}"`);
    }
    current = new Date(current.getFullYear(), current.getMonth(), 1);
    const desired = new Date(targetDate.getFullYear(), targetDate.getMonth(), 1);

    let steps = AppHelper.getMonthDiff(current, desired);
    while (steps !== 0) {
      const controlSelector = steps > 0 ? nextSelector : prevSelector;
      await panelLocator.locator(controlSelector).click();
      steps += steps > 0 ? -1 : 1;
      await this.page.waitForTimeout(100);
      labelText = (await monthLocator.first().textContent() || '').trim();
      current = new Date(`1 ${labelText}`);
      if (Number.isNaN(current.valueOf())) {
        throw new Error(`Cannot parse month label: "${labelText}"`);
      }
      current = new Date(current.getFullYear(), current.getMonth(), 1);
    }

    const dayLabel = String(targetDate.getDate());
    const dayLocator = panelLocator.locator(daySelector).filter({
      hasText: new RegExp(`^${dayLabel}$`)
    }).first();

    await dayLocator.scrollIntoViewIfNeeded();
    await dayLocator.click();
  }

  async pickCheckInDateByUI(options) {
    return this.pickDateByUI({ ...options, panelPosition: 'first' });
  }

  async pickCheckOutDateByUI(options) {
    return this.pickDateByUI({ ...options, panelPosition: 'last' });
  }
}

export default AppHelper;

