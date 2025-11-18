import BasePage from "../base/BasePage";

export default class TopDealsPage extends BasePage { 
    constructor (page, ui){
        super(page, ui);

        this.locators = {
            topDealsLink: this.page.locator("//a[text()='Top Deals']"),
            searchInput: this.page.locator("div > input#search-field"),
            pageSizeDropDown : this.page.locator("div > select#page-menu"),
            pageSizeOptions: this.page.locator("div > select#page-menu > option"),
            firstButton: this.page.locator("//li/a[@aria-label='First']"),
            previousButton: this.page.locator("//li/a[@aria-label='Previous']"),
            nextButton: this.page.locator("//li/a[@aria-label='Next']"),
            lastButton: this.page.locator("//li/a[@aria-label='Last']"),
            vegetableTable: this.page.locator("table.table-bordered"),
            vegTableHeaders: this.page.locator("table.table-bordered> thead > tr > th > span"),
            vegetableTableRows: this.page.locator("table.table-bordered> tbody > tr"),
            decendingSortIcon: this.page.locator("//th/span[text()='Veg/fruit name']/following-sibling::span"),
        };
    }
    async clickonTopDealsLink() {
        await this.locators.topDealsLink.click();
    }
    async searchVegetables(Veg) {
        await this.locators.searchInput.fill(Veg);
    }
    async clickOnPageSizeDropDown() {
        await this.locators.pageSizeDropDown.click();
    }
    async clickOnFirstButton() {
        await this.locators.firstButton.click();
    }
    async clickOnPreviousButton() {
        await this.locators.previousButton.click();
    }
    async clickOnNextButton() {
        await this.locators.nextButton.click();
    }
    async clickOnLastButton() {
        await this.locators.lastButton.click();
    }
 async getVegetableTableData() {
    // await this.locators.vegetableTable.waitFor({ state: 'visible' });
    const rows = this.locators.vegetableTableRows;
    const rowCount = await rows.count();
    const items = [];
    for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        if (await row.isVisible()) {
            const cells = row.locator('td');
            const vegName = (await cells.nth(0).textContent())?.trim();
            const price = (await cells.nth(1).textContent())?.trim();
            const discountPrice = (await cells.nth(2).textContent())?.trim();
            items.push({ vegName, price, discountPrice });
        }
    }
    return items;
    }

}