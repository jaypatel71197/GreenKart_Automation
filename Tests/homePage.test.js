import VegetableCartDataFactory from '../dataFactories/vegetableCartDataFactory.js';
import { TEXT } from '../constants/textConstants.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../pageObjects/HomePage.js';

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
});


