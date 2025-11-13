import BasePage from '../base/BasePage.js';


export default class CartPage extends BasePage {
    constructor(page) {
        super(page);
        this.locators = {
            checkoutTableRows: "//table[@class='cartTable']/tbody/tr",
            checkoutRowCells: 'td',
            summaryNoOfItems: "//div[contains(text(),'No. of Items')]",
            summaryTotalAmount: "//div[contains(text(),'Total Amount')]",
            summaryDiscount: "//div[contains(text(),'Discount')]",
            summaryTotalAfterDiscount: "//div[contains(text(),'Total After Discount')]",
            applyButton: "//button[contains(text(),'Apply')]",
            placeOrderButton: "//button[contains(text(),'Place Order')]",
            promoCodeInput: 'input.promoCode',
            invalidPromoInfo: 'span.promoInfo',
        };
    }

    async getCheckoutSummaryDetails() {
        const noOfItemsText = await this.page.locator(this.locators.summaryNoOfItems).textContent();
        const totalAmountText = await this.page.locator(this.locators.summaryTotalAmount).textContent();
        const discountText = await this.page.locator(this.locators.summaryDiscount).textContent();
        const totalAfterDiscountText = await this.page.locator(this.locators.summaryTotalAfterDiscount).textContent();

        return {
            noOfItems: noOfItemsText.replace(/[^0-9]/g, ''),
            totalAmount: totalAmountText.replace(/[^0-9]/g, ''),
            discount: discountText.replace(/[^0-9%]/g, ''),
            totalAfterDiscount: totalAfterDiscountText.replace(/[^0-9]/g, '')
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

    async enterPromoCode(promoCode) {
    await this.page.fill(this.locators.promoCodeInput, promoCode);
    }

        async clickOnApplyButton() {
        await this.page.click(this.locators.applyButton);
    }

        async clickOnPlaceOrderButton() {
        await this.page.click(this.locators.placeOrderButton);
    }

        async getInvalidPromoText() {
        return (await this.page.locator(this.locators.invalidPromoInfo).textContent()).trim();
    }
    
}
