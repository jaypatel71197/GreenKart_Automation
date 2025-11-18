import BasePage from '../base/BasePage.js';

export default class SelectCountryPage extends BasePage {
  constructor(page, ui) {
    super(page, ui);

    this.locators = {
      countryDropdown: this.page.locator("div > select"),
      countryOption: countryName => this.page.locator(`//li[contains(text(),"${countryName}")]`),
      agreeToTermsCheckbox: this.page.locator("input.chkAgree"),
      termsAndConditionsLink: this.page.locator("//a[contains(text(),'Terms & Conditions')]"),
      alertErrorMessage: this.page.locator("span.errorAlert > b"),
      proceedButton: this.page.locator("//button"),
      SuccessMessage: this.page.locator("//div[@class='wrapperTwo']/span"),
    };
  }

  async clickCountryDropdown() {
    await this.locators.countryDropdown.click();
  }

  async selectCountry(countryName) {
    await this.locators.countryOption(countryName).click();
  }

  async clickAgreeToTerms() {
    await this.locators.agreeToTermsCheckbox.click();
  }

  async clickonTermsAndConditionsLink() {
    await this.locators.termsAndConditionsLink.click();
  }

  async getAlertErrorMessage() {
    return (await this.locators.alertErrorMessage.textContent()).trim();
  }

  async getSuccessMessgae() {
    return (await this.locators.SuccessMessage.textContent()).trim();
  }

  async clickProceedButton() {
    await this.locators.proceedButton.click();
  }
}
