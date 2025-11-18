import BasePage from '../base/BasePage.js';


export default class CartPage extends BasePage {
    constructor(page, ui) {
        super(page, ui);
        this.locators = {
            checkoutTableRows: this.page.locator("//table[@class='cartTable']/tbody/tr"),
            checkoutRowCells: 'td',
            summarySection: this.page.locator("div[style*='text-align: right']"),
            summaryTotalAmount: this.page.locator("span.totAmt"),
            summaryDiscount: this.page.locator("span.discountPerc"),
            summaryTotalAfterDiscount: this.page.locator("//b[text()='Total After Discount : ']/following-sibling::span"),
            applyButton: this.page.locator("//button[contains(text(),'Apply')]"),
            placeOrderButton: this.page.locator("//button[contains(text(),'Place Order')]"),
            promoCodeInput: this.page.locator('input.promoCode'),
            invalidPromoInfo: this.page.locator('span.promoInfo'),
        };
    }

    async getCheckoutSummaryDetails() {
        const summaryText = await this.locators.summarySection.textContent();
        const noOfItemsMatch = summaryText.match(/No\. of Items\s*:\s*(\d+)/);
        const noOfItems = noOfItemsMatch ? noOfItemsMatch[1] : '';
        const totalAmountText = await this.locators.summaryTotalAmount.textContent();
        const discountText = await this.locators.summaryDiscount.textContent();
        const totalAfterDiscountText = await this.locators.summaryTotalAfterDiscount.textContent();

        return {
            noOfItems,
            totalAmount: totalAmountText.replace(/[^0-9]/g, ''),
            discount: discountText.replace(/[^0-9]/g, ''),
            totalAfterDiscount: totalAfterDiscountText.replace(/[^0-9]/g, '')
        };
    }

    async getCheckoutTableDetails() {
        await this.locators.checkoutTableRows.waitFor();
        const rows = this.locators.checkoutTableRows;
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
        await this.locators.promoCodeInput.fill(promoCode);
    }

    async clickOnApplyButton() {
        await this.locators.applyButton.click();
    }

    async clickOnPlaceOrderButton() {
        await this.locators.placeOrderButton.click();
    }

    async getInvalidPromoText() {
        return (await this.locators.invalidPromoInfo.textContent()).trim();
    }
    
}
