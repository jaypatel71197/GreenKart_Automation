import BasePage from '../base/basePage.js';
import { URLS } from '../../constants/urlConstants.js';

class HomeNavigationPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      flightsTab: "//a[contains(@href, '/flights') and contains(@class, 'nav-link')]",
      hotelsTab: "//a[contains(@href, '/hotels') and contains(@class, 'nav-link')]",
      toursTab: "//a[contains(@href, '/tours') and contains(@class, 'nav-link')]",
      visaTab: "//a[contains(@href, '/visa') and contains(@class, 'nav-link')]",
      carsTab: "//a[contains(@href, '/cars') and contains(@class, 'nav-link')]",
      blogTab: "//a[contains(@href, '/blog') and contains(@class, 'nav-link')]",
      pageHeading: 'h2>strong',
      blogHeading: 'h2.sec__title.text-white'
    };
  }

  async navigateToHome() {
    await this.navigateToUrl(URLS.BASE);
  }

  async clickOnFlightsOption() { await this.ui.clickElement(this.locators.flightsTab); }
  async clickOnHotelsOption() { await this.ui.clickElement(this.locators.hotelsTab); }
  async clickOnToursOption() { await this.ui.clickElement(this.locators.toursTab); }
  async clickOnVisaOption() { await this.ui.clickElement(this.locators.visaTab); }
  async clickOnCarsOption() { await this.ui.clickElement(this.locators.carsTab); }
  async clickOnBlogOption() { await this.ui.clickElement(this.locators.blogTab); }

  async getPageHeading() {
    const heading = this.page.locator(this.locators.pageHeading);
    await heading.waitFor({ state: 'visible', timeout: this.timeout });
    return (await heading.innerText()).trim();
  }

  async getBlogPageHeading() {
    const heading = this.page.locator(this.locators.blogHeading);
    await heading.waitFor({ state: 'visible', timeout: this.timeout });
    return (await heading.innerText()).trim();
  }
}

export default HomeNavigationPage;
