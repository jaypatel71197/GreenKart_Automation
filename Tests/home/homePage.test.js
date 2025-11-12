import VegetableCartDataFactory from '../../dataFactories/vegetableCartDataFactory.js';
import { TEXT } from '../../constants/textConstants.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';


test.describe('GreenKart Home Page', () => {

    test('Verify home page load successfully', async ({ page, log }) => {
        const homePage = new HomePage(page);
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Checking if search box is visible');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();

        // add logo assertion here 
    });

    test('Verify search results are displayed correctly', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart();
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Search for vegetable`);
        await homePage.searchVegetable(dto.name);

        log.info('Getting search results');
        const results = await homePage.getSearchResults();

        log.info(`Search results`);
        expect(results.some(name => name.toLowerCase().includes(dto.name.toLowerCase()))).toBeTruthy();
    });

     test('Verify invalid vegetable search gets no results', async ({ page, log }) => {
        const homePage = new HomePage(page);
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        const dto = VegetableCartDataFactory.getCart('invalidVeg');
        await homePage.searchVegetable(dto.name);

        const noResultMessage = await homePage.getNoResultMessage();
        expect(noResultMessage).toContain(TEXT.NO_RESULT_FOUND);
    });

    test('Verify user can add single vegetable to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('singleVeg');
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Searching for vegetable: ${dto.name}`);
        await homePage.searchVegetable(dto.name);

        log.info('Adding vegetable into cart');
        await homePage.clickAddToCartButton(dto.name);

        log.info('Getting vegetable details');
        const vegDetails = await homePage.getVegetableDetails(dto.name);

        log.info('Getting cart info');
        const cartInfo = await homePage.getCartInfo();

        log.info('Asserting cart items');
        expect(cartInfo.items).toBe(vegDetails.quantity.toString());

        log.info('Asserting cart price');
        expect(cartInfo.price).toBe(vegDetails.price.toString());
    });

    test('Verify user can add multiple vegetables to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('multipleVeg');
        await homePage.navigateToHome();

        let totalPrice = 0;
        for (const veg of dto.items) {
            log.info(`Adding vegetable to cart: ${veg.name}`);
            const vegDetails = await homePage.getVegetableDetails(veg.name);
            await homePage.clickAddToCartButton(veg.name);
            totalPrice += Number(vegDetails.price);
        }

        log.info('Getting cart info');
        const cartInfo = await homePage.getCartInfo();

        log.info('Asserting cart items');
        expect(cartInfo.items).toBe(dto.items.length.toString());

        log.info('Asserting cart price');
        expect(cartInfo.price).toBe(totalPrice.toString());
    });

        test('Verify user can add single vegetable with increased quantity to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('multiQtyVeg');
        await homePage.navigateToHome();

        const veg = dto.items[0];
        log.info(`Searching for vegetable: ${veg.name}`);
        await homePage.searchVegetable(veg.name);

        log.info(`Increasing quantity for vegetable: ${veg.name}, times: ${veg.quantity - 1}`);
        await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);

        log.info('Adding vegetable to cart');
        await homePage.clickAddToCartButton(veg.name);

        log.info('Getting vegetable details');
        const vegDetails = await homePage.getVegetableDetails(veg.name);

        const totalPrice = Number(vegDetails.price) * Number(vegDetails.quantity);

        log.info('Getting cart info');
        const cartInfo = await homePage.getCartInfo();

        log.info('Asserting cart items');
        expect(cartInfo.items).toBe('1');

        log.info('Asserting cart price');
        expect(cartInfo.price).toBe(totalPrice.toString());
    });

        test('Verify user can add multiple vegetables to cart, open cart popup, and assert cart popup details', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('multipleVeg');
        await homePage.navigateToHome();

        const addedDetails = [];
        for (const veg of dto.items) {
            log.info(`Adding vegetable to cart: ${veg.name}`);
            const vegDetails = await homePage.getVegetableDetails(veg.name);
            await homePage.clickAddToCartButton(veg.name);
            addedDetails.push({
                name: vegDetails.name,
                price: vegDetails.price,
                quantity: vegDetails.quantity
            });
        }

        log.info('Opening cart popup');
        await homePage.clickOnCartIcon();

        log.info('Getting cart popup details');
        const popupDetails = await homePage.getCartPopupDetails();

        log.info('Asserting cart popup details');
        expect(popupDetails.length).toBe(addedDetails.length);

        for (let i = 0; i < addedDetails.length; i++) {
        expect(popupDetails[i].name).toBe(addedDetails[i].name);
        expect(popupDetails[i].price).toBe(addedDetails[i].price);
        expect(popupDetails[i].quantity.replace(/\D/g, '')).toBe(addedDetails[i].quantity);
        }
    });
        test('Verify user can add single vegetable with increased quantity to cart, open cart popup, and assert cart popup details', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('multiQtyVeg');
        await homePage.navigateToHome();

        const veg = dto.items[0];
        log.info(`Searching for vegetable: ${veg.name}`);
        await homePage.searchVegetable(veg.name);

        log.info(`Increasing quantity for vegetable: ${veg.name}, times: ${veg.quantity - 1}`);
        await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);

        log.info('Adding vegetable to cart');
        await homePage.clickAddToCartButton(veg.name);

        log.info('Getting vegetable details');
        const vegDetails = await homePage.getVegetableDetails(veg.name);

        log.info('Opening cart popup');
        await homePage.clickOnCartIcon();

        log.info('Getting cart popup details');
        const popupDetails = await homePage.getCartPopupDetails();

        log.info('Asserting cart popup details');
        expect(popupDetails.length).toBe(1);
        expect(popupDetails[0].name).toBe(vegDetails.name);
        expect(popupDetails[0].price).toBe(vegDetails.price);
        expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(vegDetails.quantity);
    });

    test('Verify removing single vegetable from cart popup', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('singleVeg');

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Searching for vegetable: ${dto.name}`);
        await homePage.searchVegetable(dto.name);

        log.info('Getting vegetable details');
        const vegDetails = await homePage.getVegetableDetails(dto.name);

        log.info('Adding vegetable into cart');
        await homePage.clickAddToCartButton(dto.name);

        log.info('Opening cart popup');
        await homePage.clickOnCartIcon();

        log.info('Verifying item is present in cart popup');
        let popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.some(item => item.name === vegDetails.name)).toBeTruthy();

        log.info('Removing the vegetable from cart popup');
        await homePage.removeItemFromCartPopup(vegDetails.name);

        log.info('Verifying empty cart message is visible');
        expect(await homePage.isEmptyCartVisible()).toBeTruthy();

        log.info('Verifying proceed to checkout button is disabled');
        expect(await homePage.isproceedToCheckoutButtonDisabled()).toBeTruthy();

        log.info('Verifying cart info shows 0 items and 0 price');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items.replace(/\D/g, '')).toBe('0');
        expect(cartInfo.price.replace(/\D/g, '')).toBe('0');
    });

    test('Verify removing one vegetable from cart updates cart info', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const dto = VegetableCartDataFactory.getCart('multipleVeg');

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        let totalPrice = 0;
        const addedDetails = [];
        for (const veg of dto.items) {
            log.info(`Adding vegetable to cart: ${veg.name}`);
            const vegDetails = await homePage.getVegetableDetails(veg.name);
            await homePage.clickAddToCartButton(veg.name);
            addedDetails.push({
                name: vegDetails.name,
                price: vegDetails.price,
                quantity: vegDetails.quantity
            });
            totalPrice += Number(vegDetails.price);
        }

        log.info('Opening cart popup');
        await homePage.clickOnCartIcon();

        log.info('Verifying items are present in cart popup');
        let popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.length).toBe(addedDetails.length);

        const itemsToRemove = [ addedDetails[0].name ];
        log.info(`Removing item(s) from cart popup: ${itemsToRemove.join(', ')}`);
        let totalRemovedAmount = 0;
        for (const itemName of itemsToRemove) {
            log.info(`Removing item from cart popup: ${itemName}`);
            await homePage.removeItemFromCartPopup(itemName);
            await page.waitForTimeout(1000);
            const cartItemIndex = addedDetails.findIndex(cartItem => cartItem.name === itemName);
            if (cartItemIndex !== -1) {
                totalRemovedAmount += Number(addedDetails[cartItemIndex].price);
                addedDetails.splice(cartItemIndex, 1);
            } else {
                log.warn(`Removed item "${itemName}" was not present in addedDetails`);
            }
        }
        const popupDetailsAfter = await homePage.getCartPopupDetails();
        for (const itemName of itemsToRemove) {
            expect(popupDetailsAfter.some(item => item.name === itemName)).toBeFalsy();
        }
        log.info('Verifying cart info is updated after removal');
        
        const cartInfo = await homePage.getCartInfo();
        const expectedItems = (dto.items.length - itemsToRemove.length).toString();
        const expectedPrice = (totalPrice - totalRemovedAmount).toString();
        totalPrice = totalPrice - totalRemovedAmount;
        expect(cartInfo.items.replace(/\D/g, '')).toBe(expectedItems);
        expect(cartInfo.price.replace(/\D/g, '')).toBe(expectedPrice);
        
    });

});


