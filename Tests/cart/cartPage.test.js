import VegetableCartDataFactory from '../../dataFactories/vegetableCartDataFactory.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';
import CartPage  from '../../pageObjects/cart/cartPage.js';

test('Verify checkout table details match selected vegetables and totals', async ({ page, log }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const dto = VegetableCartDataFactory.getCart('multipleVeg');

    await homePage.navigateToHome();

    const selectedItems = [];
    let calculatedTotal = 0;
    for (const veg of dto.items) {
        await homePage.clickAddToCartButton(veg.name);
        const vegDetails = await homePage.getVegetableDetails(veg.name);
        const total = (Number(vegDetails.price) * Number(vegDetails.quantity)).toString();
        calculatedTotal += Number(total);
        selectedItems.push({
            name: vegDetails.name,
            quantity: vegDetails.quantity,
            price: vegDetails.price,
            total,
            vegName: veg.name
        });
    }

    await homePage.clickOnCartIcon();
    await homePage.clickOnProceedToCheckoutBtn();

    const checkoutTableDetails = await cartPage.getCheckoutTableDetails();

    expect(checkoutTableDetails.length).toBe(selectedItems.length);

    for (const selected of selectedItems) {
        const found = checkoutTableDetails.find(item =>
            item.name === selected.name &&
            item.quantity === selected.quantity &&
            item.price === selected.price &&
            item.total === selected.total &&
            item.image.toLowerCase().includes(selected.vegName.toLowerCase())
        );
        expect(found).toBeTruthy();
    }

    const tableTotal = checkoutTableDetails.reduce((sum, item) => sum + Number(item.total), 0);
    expect(tableTotal).toBe(calculatedTotal);
});