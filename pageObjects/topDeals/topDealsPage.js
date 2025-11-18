import BasePage from "../base/BasePage";

export default class TopDealsPage extends BasePage { 
    constructor (page, ui){
        super(page, ui);

        this.locators = {
            searchInputBox: this.page.locator("input[type='search']"),
            productNames: this.page.locator("tr td:nth-child(1)"),
        };
    }
    async searchForProduct(productName) {
        await this.locators.searchInputBox.fill(productName);
    }
}