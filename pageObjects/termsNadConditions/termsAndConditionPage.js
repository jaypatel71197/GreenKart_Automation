import BasePage from '../base/BasePage.js';

export default class TermsAndConditionPage extends BasePage {
    constructor(page, ui) {
        super(page, ui);

        this.locators = {
            termsAndConditionsText: this.page.locator("div.wrapperTwo"),
        };
    }
    async getTermsAndConditionsText() {
        return (await this.locators.termsAndConditionsText.textContent()).trim();
    }
}