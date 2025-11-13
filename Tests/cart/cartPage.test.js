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

    log.info('Navigating to GreenKart home page');
    await homePage.navigateToHome();

    const selectedItems = [];
    let calculatedTotal = 0;
    for (const veg of dto.items) {
        log.info(`Adding vegetable to cart: ${veg.name}`);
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

    log.info('Opening cart popup');
    await homePage.clickOnCartIcon();
    log.info('Proceeding to checkout');
    await homePage.clickOnProceedToCheckoutBtn();

    log.info('Getting checkout table details');
    const checkoutTableDetails = await cartPage.getCheckoutTableDetails();
    expect(checkoutTableDetails.length).toBe(selectedItems.length);

    for (const selected of selectedItems) {
        log.info(`Verifying checkout details for: ${selected.name}`);
        const found = checkoutTableDetails.find(item =>
            item.name === selected.name &&
            item.quantity === selected.quantity &&
            item.price === selected.price &&
            item.total === selected.total &&
            item.image.toLowerCase().includes(selected.vegName.toLowerCase())
        );
        expect(found).toBeTruthy();
    }

    log.info('Verifying total price in table');
    const tableTotal = checkoutTableDetails.reduce((sum, item) => sum + Number(item.total), 0);
    expect(tableTotal).toBe(calculatedTotal);
});

test('Verify checkout table details for multiQtyVeg', async ({ page, log }) => {
    const homePage = new HomePage(page);
    const cartPage = new CartPage(page);
    const dto = VegetableCartDataFactory.getCart('multiQtyVeg');
    const veg = dto.items[0];

    log.info('Navigating to GreenKart home page');
    await homePage.navigateToHome();

    log.info(`Searching for vegetable: ${veg.name}`);
    await homePage.searchVegetable(veg.name);
    log.info(`Increasing quantity for vegetable: ${veg.name}, times: ${veg.quantity - 1}`);
    await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);
    log.info('Adding vegetable to cart');
    await homePage.clickAddToCartButton(veg.name);

    log.info('Getting vegetable details');
    const vegDetails = await homePage.getVegetableDetails(veg.name);
    const expectedTotal = (Number(vegDetails.price) * Number(vegDetails.quantity)).toString();

    log.info('Opening cart popup');
    await homePage.clickOnCartIcon();
    log.info('Proceeding to checkout');
    await homePage.clickOnProceedToCheckoutBtn();

    log.info('Getting checkout table details');
    const checkoutTableDetails = await cartPage.getCheckoutTableDetails();

    expect(checkoutTableDetails.length).toBe(1);

    log.info('Verifying checkout table details for vegetable');
    const item = checkoutTableDetails[0];
    expect(item.name).toBe(vegDetails.name);
    expect(item.quantity).toBe(vegDetails.quantity);
    expect(item.price).toBe(vegDetails.price);
    expect(item.total).toBe(expectedTotal);
    expect(item.image.toLowerCase()).toContain(veg.name.toLowerCase());

    log.info('Verifying total price in table');
    const tableTotal = checkoutTableDetails.reduce((sum, i) => sum + Number(i.total), 0);
    expect(tableTotal).toBe(Number(expectedTotal));
});