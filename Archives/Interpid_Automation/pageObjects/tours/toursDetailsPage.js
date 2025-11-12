import BasePage from '../base/basePage.js';

class ToursDetailsPage extends BasePage {
  constructor(page) {
    super(page);
    this.locators = {
      heading: '.h3.fw-bold.mb-0.py-1',
      overviewPanel: 'span.total>strong',
      bookNowBtn: 'button:has-text("Book Now")',
      adultsValue: 'select[name="adults"] option[selected]#adults',
      childrenValue: 'select[name="childs"] option[selected]',
      adultsSelect: 'select[name="adults"]',
      childrenSelect: 'select[name="childs"]'
    };
  }

  async getHeading() {
    const headingLocator = this.page.locator(this.locators.heading).first();
    await headingLocator.waitFor({ state: 'visible', timeout: this.timeout });
    const heading = await headingLocator.innerText();
    return (heading).trim();
  }

  async getPriceText() {
    const priceNode = this.page.locator(this.locators.overviewPanel).first();
    await priceNode.waitFor({ state: 'visible', timeout: this.timeout });
    const amount = (await priceNode.innerText()).trim();
    const currency = await priceNode.evaluate(node => {
      const label = node.parentElement?.previousElementSibling;
      return (label?.textContent).trim();
    });
    return `${currency}${amount}`.trim();
  }

  async getOverview() {
    const [title, price] = await Promise.all([
      this.getHeading(),
      this.getPriceText()
    ]);
    return { title, price };
  }

async getTravellersDetails() {
  const adults = await this.page.locator(this.locators.adultsSelect).inputValue();
  const children = await this.page.locator(this.locators.childrenSelect).inputValue();
  return {
    adults: Number(adults.trim()),
    children: Number(children.trim())
  };
}

  async clickBookNowButton() {
    const button = this.page.locator(this.locators.bookNowBtn).first();
    await button.waitFor({ state: 'visible', timeout: this.timeout });
    await button.click();
  }
}

export default ToursDetailsPage;
