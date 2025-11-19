import BasePage from "../base/BasePage";

export default class TopDealsPage extends BasePage { 
    constructor (page){
        super(page);

        this.locators = {
            
            searchInput: "div > input#search-field",
             checkoutRowCells: 'td',
            pageSizeDropDown : "div > select#page-menu",
            pageSizeOptions: "div > select#page-menu > option",
            firstButton: "//li/a[@aria-label='First']",
            previousButton: "//li/a[@aria-label='Previous']",
            nextButton: "//li/a[@aria-label='Next']",
            lastButton: "//li/a[@aria-label='Last']",
            vegetableTable: "table.table-bordered",
            vegTableHeaders: "table.table-bordered> thead > tr > th > span",
            vegetableTableRows: "//div[@class='container']/table[@class='table table-bordered']/tbody/tr",
            decendingSortIcon: "//th/span[text()='Veg/fruit name']/following-sibling::span",
        };
    }

    async searchVegetables(Veg) {
        await this.page.fill(this.locators.searchInput, Veg);
    }
    async clickOnPageSizeDropDown() {
        await this.page.click(this.locators.pageSizeDropDown);
    }
    async clickOnFirstButton() {
        await this.page.click(this.locators.firstButton);
    }
    async clickOnPreviousButton() {
        await this.page.click(this.locators.previousButton);
    }
    async clickOnNextButton() {
        await this.page.click(this.locators.nextButton);
    }
    async clickOnLastButton() {
        await this.page.click(this.locators.lastButton);
    }
async getVegetableTableData() {
    await this.page.waitForSelector(this.locators.vegetableTableRows);
    const rows = this.page.locator(this.locators.vegetableTableRows);
    const rowCount = await rows.count();
    const items = [];

    for (let i = 0; i < rowCount; i++) {
        const row = rows.nth(i);
        const cells = row.locator(this.locators.checkoutRowCells);  

        const vegName = (await cells.nth(0).textContent())?.trim();
        const price = (await cells.nth(1).textContent())?.trim();
        const discountPrice = (await cells.nth(2).textContent())?.trim();

        items.push({ vegName, price, discountPrice });
    }

    return items;
}



    

}