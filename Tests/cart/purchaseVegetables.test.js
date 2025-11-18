
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';
import CartPage from '../../pageObjects/cart/cartPage.js';
import VegetableCartDataFactory from '../../dataFactories/vegetableCartDataFactory.js';
import { TEXT } from '../../constants/textConstants.js';
import SelectCountryPage from '../../pageObjects/selectCountry/selectCountryPage.js';

test.describe('GreenKart Purchase Vegetables', () => {
    test('End-to-end: Single vegetable purchase flow', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const cartPage = new CartPage(page);
        const selectCountryPage = new SelectCountryPage(page);
        const vegetableData = VegetableCartDataFactory.getData('singleVeg');
        const vegName = vegetableData.name;

        log.info('Navigate to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Assert home page loaded');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();

        log.info('Search for vegetable and assert result');
        await homePage.searchVegetable(vegName);
        const results = await homePage.getSearchResults();
        expect(results.some(name => name.toLowerCase().includes(vegName.toLowerCase()))).toBeTruthy();

        log.info('Get vegetable details');
        const vegDetails = await homePage.getVegetableDetails(vegName);

        log.info('Add vegetable to cart');
        await homePage.clickAddToCartButton(vegName);

        log.info('Verify cart info matches added vegetable');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe(vegDetails.quantity.toString());
        expect(cartInfo.price).toBe(vegDetails.price.toString());

        log.info('Open cart popup and verify details');
        await homePage.clickOnCartIcon();
        const popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.length).toBe(1);
        expect(popupDetails[0].name).toBe(vegDetails.name);
        expect(popupDetails[0].price).toBe(vegDetails.price);
        expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(vegDetails.quantity);

        log.info('Proceed to checkout');
        await homePage.proceedToCheckout();

        log.info('Verify details in checkout table');
        const tableDetails = await cartPage.getCheckoutTableDetails();
        expect(tableDetails.length).toBe(1);
        expect(tableDetails[0].name).toBe(vegDetails.name);
        expect(tableDetails[0].price).toBe(vegDetails.price);
        expect(tableDetails[0].quantity).toBe(vegDetails.quantity);

        log.info('Verify summary details');
        const summary = await cartPage.getCheckoutSummaryDetails();
        expect(summary.noOfItems).toBe('1');
        expect(summary.totalAmount).toBe(vegDetails.price);
        if (summary.discountPercent) {
            const totalAmount = Number(summary.totalAmount);
            const discountPercent = Number(summary.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(summary.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(summary.totalAfterDiscount).toBe(summary.totalAmount);
        }

        log.info('Place order');
        await cartPage.clickOnPlaceOrderButton();

        log.info('Agree to terms and proceed');
        await selectCountryPage.clickAgreeToTerms();
        await selectCountryPage.clickProceedButton();

        log.info('Assert success message');
        const successMessage = await selectCountryPage.getSuccessMessgae();
        expect(successMessage).toBe(TEXT.ORDER_SUCCESS_MESSAGE);
        });

    test('End-to-end: Multiple vegetables purchase flow', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const cartPage = new CartPage(page);
        const selectCountryPage = new SelectCountryPage(page);
        const vegetableData = VegetableCartDataFactory.getData('multipleVeg');

        log.info('Navigate to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Assert home page loaded');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();

        let totalPrice = 0;
        const addedDetails = [];
        for (const veg of vegetableData.items) {
            log.info(`Adding vegetable to cart: ${veg.name}`);
            if (veg.quantity > 1) {
                await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);
            }
            const vegDetails = await homePage.getVegetableDetails(veg.name);
            await homePage.clickAddToCartButton(veg.name);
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

        log.info('Verify cart info matches added vegetables');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe(vegetableData.items.length.toString());
        expect(cartInfo.price).toBe(totalPrice.toString());

        log.info('Open cart popup and verify details');
        await homePage.clickOnCartIcon();
        const popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.length).toBe(addedDetails.length);
        for (let i = 0; i < addedDetails.length; i++) {
            expect(popupDetails[i].name).toBe(addedDetails[i].name);
            const expectedTotalPrice = (Number(popupDetails[i].price) * Number(popupDetails[i].quantity.replace(/\D/g, ''))).toString();
            expect(expectedTotalPrice).toBe(addedDetails[i].price);
            expect(popupDetails[i].quantity.replace(/\D/g, '')).toBe(addedDetails[i].quantity);
        }

        log.info('Proceed to checkout');
        await homePage.proceedToCheckout();

        log.info('Verify details in checkout table');
        const tableDetails = await cartPage.getCheckoutTableDetails();
        expect(tableDetails.length).toBe(addedDetails.length);
        for (let i = 0; i < addedDetails.length; i++) {
            expect(tableDetails[i].name).toBe(addedDetails[i].name);
            expect(tableDetails[i].price).toBe(addedDetails[i].unitPrice);
            expect(tableDetails[i].quantity).toBe(addedDetails[i].quantity);
            expect(tableDetails[i].total).toBe(addedDetails[i].price);
            expect(tableDetails[i].image.toLowerCase()).toContain(addedDetails[i].vegName.toLowerCase());
        }

        log.info('Verify summary details');
        const summary = await cartPage.getCheckoutSummaryDetails();
        expect(summary.noOfItems).toBe(vegetableData.items.length.toString());
        expect(summary.totalAmount).toBe(totalPrice.toString());
        if (summary.discountPercent) {
            const totalAmount = Number(summary.totalAmount);
            const discountPercent = Number(summary.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(summary.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(summary.totalAfterDiscount).toBe(summary.totalAmount);
        }

        log.info('Place order');
        await cartPage.clickOnPlaceOrderButton();

        log.info('Agree to terms and proceed');
        await selectCountryPage.clickAgreeToTerms();
        await selectCountryPage.clickProceedButton();

        log.info('Assert success message');
        const successMessage = await selectCountryPage.getSuccessMessgae();
        expect(successMessage).toBe(TEXT.ORDER_SUCCESS_MESSAGE);
        });
    
    test('End-to-end: Single vegetable with multiple quantity purchase flow', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const cartPage = new CartPage(page);
        const selectCountryPage = new SelectCountryPage(page);
        const vegetableData = VegetableCartDataFactory.getData('multiQtyVeg');
        const veg = vegetableData.items[0];

        log.info('Navigate to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Assert home page loaded');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();

        log.info(`Search for vegetable: ${veg.name}`);
        await homePage.searchVegetable(veg.name);

        log.info(`Increase quantity for vegetable: ${veg.name}, times: ${veg.quantity - 1}`);
        if (veg.quantity > 1) {
            await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);
        }

        log.info('Get vegetable details');
        const vegDetails = await homePage.getVegetableDetails(veg.name);

        log.info('Add vegetable to cart');
        await homePage.clickAddToCartButton(veg.name);

        const vegTotalPrice = (Number(vegDetails.price) * Number(vegDetails.quantity)).toString();

        log.info('Verify cart info matches added vegetable');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe('1');
        expect(cartInfo.price).toBe(vegTotalPrice);

        log.info('Open cart popup and verify details');
        await homePage.clickOnCartIcon();
        const popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.length).toBe(1);
        expect(popupDetails[0].name).toBe(vegDetails.name);
        expect(popupDetails[0].price).toBe(vegDetails.price);
        expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(vegDetails.quantity);

        log.info('Proceed to checkout');
        await homePage.proceedToCheckout();

        log.info('Verify details in checkout table');
        const tableDetails = await cartPage.getCheckoutTableDetails();
        expect(tableDetails.length).toBe(1);
        expect(tableDetails[0].name).toBe(vegDetails.name);
        expect(tableDetails[0].price).toBe(vegDetails.price);
        expect(tableDetails[0].quantity).toBe(vegDetails.quantity);
        expect(tableDetails[0].total).toBe(vegTotalPrice);
        expect(tableDetails[0].image.toLowerCase()).toContain(veg.name.toLowerCase());

        log.info('Verify summary details');
        const summary = await cartPage.getCheckoutSummaryDetails();
        expect(summary.noOfItems).toBe('1');
        expect(summary.totalAmount).toBe(vegTotalPrice);
        if (summary.discountPercent) {
            const totalAmount = Number(summary.totalAmount);
            const discountPercent = Number(summary.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(summary.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(summary.totalAfterDiscount).toBe(summary.totalAmount);
        }

        log.info('Place order');
        await cartPage.clickOnPlaceOrderButton();

        log.info('Agree to terms and proceed');
        await selectCountryPage.clickAgreeToTerms();
        await selectCountryPage.clickProceedButton();

        log.info('Assert success message');
        const successMessage = await selectCountryPage.getSuccessMessgae();
        expect(successMessage).toBe(TEXT.ORDER_SUCCESS_MESSAGE);
        });
});