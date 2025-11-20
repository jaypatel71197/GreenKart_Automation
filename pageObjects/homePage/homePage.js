import BasePage from '../base/BasePage.js';
import { URLS } from '../../constants/urlConstants.js';

export default class HomePage extends BasePage {
    constructor(page) {
        super(page);
        this.locators = {
            header: "//div[contains(@class, 'brand') and contains(., 'GREEN') and contains(., 'KART')]",
            searchBox: 'input.search-keyword',
            productsWrapper:'div.products-wrapper > div',
            productCards: '.products .product',
            productName: 'h4.product-name',
            productPrice: 'p.product-price',
            productQuantity: 'input.quantity',
            addToCartButton: "//div[@class='product-action']/button",
            addToCartButtonByName: vegName => `//div[@class='product'][.//h4[contains(text(),'${vegName}')]]//button[contains(text(),'ADD TO CART')]`,
            quantityPlusButton: vegName => `.product:has-text("${vegName}") .increment`,
            vegetableCardByName: vegName => `//div[@class='product'][.//h4[contains(text(),'${vegName}')]]`,
            cartItems: "//div[@class='cart-info']//tr[td[normalize-space()='Items']]//strong",
            cartPrice: "//div[@class='cart-info']//tr[td[normalize-space()='Price']]//strong",
            cartIcon: 'a.cart-icon',
            noResultMessage: 'div.no-results > h2',
            cartItemPopup: 'div.cart-preview.active',
            cartPopupItemRows: 'div.cart-preview.active > div > div > ul.cart-items > li.cart-item',
            cartPopupItemName: 'p.product-name',
            cartPopupItemQty: 'p.quantity',
            cartPopupItemPrice: 'p.product-price',
            cartPopupRemoveButtonByName: vegName => `//div[@class='product-info'][p[contains(text(),'${vegName}')]]/following-sibling::a`,
            proceedToCheckoutButton: "//div[@class='action-block']/button[contains(text(),'PROCEED TO CHECKOUT')]",
            diabledProceedToCheckoutButton: "//div[@class='action-block']//button[contains(text(),'PROCEED TO CHECKOUT') and contains(@class,'disabled')]",
            emptyCart: 'div.cart-preview.active> div> div > div.empty-cart',
            topDealsLink: "//a[text()='Top Deals']",
        };
    }

    async getNoResultMessage() {
        return await this.page.locator(this.locators.noResultMessage).textContent();
    }
    async getCartInfo() {
        const itemsElement = await this.page.locator(this.locators.cartItems);
        const priceElement = await this.page.locator(this.locators.cartPrice);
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
    return (await this.page.locator(this.locators.header).textContent()).trim();
    }
    async clickonTopDealsLink() {
        await this.page.click(this.locators.topDealsLink);
    }

    async isSearchBoxVisible() {
            return await this.page.isVisible(this.locators.searchBox);
    }

    async isProductsWrapperVisible() {
        return await this.page.isVisible(this.locators.productsWrapper);
    }
    async isEmptyCartVisible() {
        return await this.page.isVisible(this.locators.emptyCart);
    }

    async isproceedToCheckoutButtonDisabled() {
        return await this.page.isVisible(this.locators.diabledProceedToCheckoutButton);
    }

    async searchVegetable(vegName) {
            await this.ui.clearAndFill(this.locators.searchBox, vegName);
            await this.page.waitForTimeout(500);
    }

    async getSearchResults() {
            const products = await this.page.$$(this.locators.productCards);
            const names = [];
            for (const product of products) {
                const name = await product.$eval(this.locators.productName, el => el.textContent.trim());
                names.push(name);
     }
     return names;
    }

    async addFirstProductToCart() {
        const firstProduct = await this.page.$(this.locators.productCards);
        if (firstProduct) {
        const addToCartBtn = await firstProduct.$(this.locators.addToCartButton);
        if (addToCartBtn) {
        await this.ui.clickElement(addToCartBtn);
        }
        }
    }
    async getVegetableDetails(vegName) {
    const card = await this.page.locator(this.locators.vegetableCardByName(vegName));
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
        await this.page.click(this.locators.addToCartButtonByName(vegName));
    }
    async clickOnCartIcon() {
        await this.page.click(this.locators.cartIcon);
    }

    async removeItemFromCartPopup(vegName) {
        await this.page.click(this.locators.cartPopupRemoveButtonByName(vegName));
    }

        async clickonIncreaseButton(vegName, times = 1) {
            for (let i = 0; i < times; i++) {
            await this.ui.clickElement(this.locators.quantityPlusButton(vegName));
        }
    }

    async isCartItemsVisible() {
        return await this.page.isVisible(this.locators.cartItemPopup);
    }
    
    async proceedToCheckout() {
        await this.ui.clickElement(this.locators.proceedToCheckoutButton);
    }

async getCartPopupDetails() {
    await this.page.waitForSelector(this.locators.cartPopupItemRows);
    const itemLocators = this.page.locator(this.locators.cartPopupItemRows);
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
    async addMultipleVegetablesToCart(vegetableItems, log) {
        let totalPrice = 0;
        const addedDetails = [];
        for (const veg of vegetableItems) {
            if (log) log.info(`Adding vegetable to cart: ${veg.name}`);
            if (veg.quantity > 1) {
                await this.clickonIncreaseButton(veg.name, veg.quantity - 1);
            }
            const vegDetails = await this.getVegetableDetails(veg.name);
            await this.clickAddToCartButton(veg.name);
            const vegTotalPrice = (Number(vegDetails.price) * Number(vegDetails.quantity)).toString();
            addedDetails.push({
                name: vegDetails.name,
                unitPrice: vegDetails.price,
                price: vegTotalPrice,
                quantity: vegDetails.quantity,
                vegName: veg.name
            });
            totalPrice += Number(vegTotalPrice);
        }
        return { addedDetails, totalPrice };
    }
}

