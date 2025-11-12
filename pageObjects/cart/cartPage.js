import BasePage from '../base/basePage.js';


export default class CartPage extends BasePage {
    constructor(page) {
        super(page);
        this.locators = {
            checkoutTableRows: "//table[@class='cartTable']/tbody/tr",
            checkoutRowCells: 'td',
        };
    }

    async getCheckoutTableDetails() {
        await this.page.waitForSelector(this.locators.checkoutTableRows);
        const rows = this.page.locator(this.locators.checkoutTableRows);
        const rowCount = await rows.count();
        const items = [];
        for (let i = 0; i < rowCount; i++) {
            const row = rows.nth(i);
            const cells = row.locator(this.locators.checkoutRowCells);
            const image = await cells.nth(0).locator('img').getAttribute('src');
            const name = (await cells.nth(1).textContent())?.trim();
            const quantity = (await cells.nth(2).textContent())?.trim();
            const price = (await cells.nth(3).textContent())?.trim();
            const total = (await cells.nth(4).textContent())?.trim();
            items.push({ image, name, quantity, price, total });
        }
        return items;
    }
}
