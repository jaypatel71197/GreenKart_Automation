
export default class TermsAndConditionPage  {
    constructor(page) {
        this.page = page;

        this.locators = {
            termsAndConditionsText: this.page.locator("div.wrapperTwo"),
        };
    }
    async getTermsAndConditionsText() {
        return (await this.locators.termsAndConditionsText.textContent()).trim();
    }
}