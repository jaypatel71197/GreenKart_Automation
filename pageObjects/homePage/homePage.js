import BasePage from '../base/BasePage.js';
import { URLS } from '../../constants/urlConstants.js';

export default class HomePage extends BasePage {
    constructor(page, ui) {
        super(page, ui);
        this.locators = {
            header: this.page.locator("//div[contains(@class, 'brand') and contains(., 'GREEN') and contains(., 'KART')]") ,
            searchBox: this.page.locator('input.search-keyword'),
            productsWrapper: this.page.locator('div.products-wrapper > div'),
            productCards: this.page.locator('.products .product'),
            productName: this.page.locator('h4.product-name'),
            productPrice: this.page.locator('p.product-price'),
            productQuantity: this.page.locator('input.quantity'),
            addToCartButtonByName: vegName => this.page.locator(`//div[@class='product'][.//h4[contains(text(),'${vegName}')]]//button[contains(text(),'ADD TO CART')]`),
            quantityPlusButton: vegName => this.page.locator(`.product:has-text("${vegName}") .increment`),
            vegetableCardByName: vegName => this.page.locator(`//div[@class='product'][.//h4[contains(text(),'${vegName}')]]`),
            cartItems: this.page.locator("//div[@class='cart-info']//tr[td[normalize-space()='Items']]//strong"),
            cartPrice: this.page.locator("//div[@class='cart-info']//tr[td[normalize-space()='Price']]//strong"),
            cartIcon: this.page.locator('a.cart-icon'),
            noResultMessage: this.page.locator('div.no-results > h2'),
            cartItemPopup: this.page.locator('div.cart-preview.active'),
            cartPopupItemRows: this.page.locator('div.cart-preview.active > div > div > ul.cart-items > li.cart-item'),
            cartPopupItemName: this.page.locator('p.product-name'),
            cartPopupItemQty: this.page.locator('p.quantity'),
            cartPopupItemPrice: this.page.locator('p.product-price'),
            cartPopupRemoveButtonByName: vegName => this.page.locator(`//div[@class='product-info'][p[contains(text(),'${vegName}')]]/following-sibling::a`),
            proceedToCheckoutButton: this.page.locator("//div[@class='action-block']/button[contains(text(),'PROCEED TO CHECKOUT')]"),
            diabledProceedToCheckoutButton: this.page.locator("//div[@class='action-block']//button[contains(text(),'PROCEED TO CHECKOUT') and contains(@class,'disabled')]"),
            emptyCart: this.page.locator('div.cart-preview.active> div> div > div.empty-cart'),
        };
    }

    async getNoResultMessage() {
        return await this.locators.noResultMessage.textContent();
    }
    async getCartInfo() {
        const itemsElement = this.locators.cartItems;
        const priceElement = this.locators.cartPrice;
        const items = await itemsElement.textContent();
        const price = await priceElement.textContent();
        return {
            items: items.trim(),
            price: price.trim()
        };
    }

    async navigateToHome() {
        await this.navigateToUrl(URLS.BASE, { waitForLoad: true });
    }
    async getHomePageHeader() {
        return (await this.locators.header.textContent()).trim();
    }

    async isSearchBoxVisible() {
        return await this.locators.searchBox.isVisible();
    }

    async isProductsWrapperVisible() {
        return await this.locators.productsWrapper.isVisible();
    }
    async isEmptyCartVisible() {
        return await this.locators.emptyCart.isVisible();
    }

    async isproceedToCheckoutButtonDisabled() {
        return await this.locators.diabledProceedToCheckoutButton.isVisible();
    }

    async searchVegetable(vegName) {
            await this.ui.clearAndFill(this.locators.searchBox, vegName);
            await this.page.waitForTimeout(500);
    }

    async getSearchResults() {
            const products = await this.locators.productCards.elementHandles();
            const names = [];
            for (const product of products) {
                const name = await product.$eval('h4.product-name', el => el.textContent.trim());
                names.push(name);
     }
     return names;
    }

    async addFirstProductToCart() {
        const firstProduct = (await this.locators.productCards.elementHandles())[0];
        if (firstProduct) {
        const addToCartBtn = await firstProduct.$('//div[@class="product-action"]/button');
        if (addToCartBtn) {
        await this.ui.clickElement(addToCartBtn);
        }
        }
    }
    async getVegetableDetails(vegName) {
        const card = this.locators.vegetableCardByName(vegName);
        const name = await card.locator(this.locators.productName).textContent();
        const price = await card.locator(this.locators.productPrice).textContent();
        const quantity = await card.locator(this.locators.productQuantity).inputValue();

    return {
        name: name.trim(),
        price: price.trim(),
        quantity: quantity.trim()
        };
    }

    async clickAddToCartButton(vegName) {
        await this.locators.addToCartButtonByName(vegName).click();
    }
    async clickOnCartIcon() {
        await this.locators.cartIcon.click();
    }

    async removeItemFromCartPopup(vegName) {
        await this.locators.cartPopupRemoveButtonByName(vegName).click();
    }

        async clickonIncreaseButton(vegName, times = 1) {
            for (let i = 0; i < times; i++) {
            await this.locators.quantityPlusButton(vegName).click();
        }
    }

    async isCartItemsVisible() {
        return await this.locators.cartItemPopup.isVisible();
    }
    
    async proceedToCheckout() {
        await this.locators.proceedToCheckoutButton.click();
    }

async getCartPopupDetails() {
    await this.locators.cartPopupItemRows.waitFor();
    const itemLocators = this.locators.cartPopupItemRows;
    const count = await itemLocators.count();
    const items = [];
    for (let i = 0; i < count; i++) {
        const item = itemLocators.nth(i);
        const name = await item.locator(this.locators.cartPopupItemName).textContent();
        const price = await item.locator(this.locators.cartPopupItemPrice).textContent();
        const quantity = await item.locator(this.locators.cartPopupItemQty).textContent();
        items.push({
            name: name.trim(),
            price: price.trim(),
            quantity: quantity.trim()
        });
    }
    return items;
}
}

