
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';
import CartPage from '../../pageObjects/cart/cartPage.js';
import vegetableScenarios from '../../data/vegetables.json';
import { TEXT } from '../../constants/textConstants.js';
import SelectCountryPage from '../../pageObjects/selectCountry/selectCountryPage.js';

test.describe('GreenKart Purchase Vegetables', () => {
    test('End-to-end: Single vegetable purchase flow', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const cartPage = new CartPage(page);
        const selectCountryPage = new SelectCountryPage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'singleVeg');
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
        const checkoutSummaryDetails = await cartPage.getCheckoutSummaryDetails();
        expect(checkoutSummaryDetails.noOfItems).toBe('1');
        expect(checkoutSummaryDetails.totalAmount).toBe(vegDetails.price);
        if (checkoutSummaryDetails.discountPercent) {
            const totalAmount = Number(checkoutSummaryDetails.totalAmount);
            const discountPercent = Number(checkoutSummaryDetails.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(checkoutSummaryDetails.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(checkoutSummaryDetails.totalAfterDiscount).toBe(checkoutSummaryDetails.totalAmount);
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
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multipleVeg');

        log.info('Navigate to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Assert home page loaded');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();

        const { addedDetails, totalPrice } = await homePage.addMultipleVegetablesToCart(vegetableData.items);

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
        const checkoutSummaryDetails = await cartPage.getCheckoutSummaryDetails();
        expect(checkoutSummaryDetails.noOfItems).toBe(vegetableData.items.length.toString());
        expect(checkoutSummaryDetails.totalAmount).toBe(totalPrice.toString());
        if (checkoutSummaryDetails.discountPercent) {
            const totalAmount = Number(checkoutSummaryDetails.totalAmount);
            const discountPercent = Number(checkoutSummaryDetails.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(checkoutSummaryDetails.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(checkoutSummaryDetails.totalAfterDiscount).toBe(checkoutSummaryDetails.totalAmount);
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
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multiQtyVeg');
        const veg = { name: vegetableData.name, quantity: vegetableData.quantity };

        log.info('Navigate to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Assert home page loaded');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();

        log.info(`Search for vegetable: ${veg.name}`);
        await homePage.searchVegetable(veg.name);

        const { addedDetails } = await homePage.addMultipleVegetablesToCart([veg]);
        const vegDetails = addedDetails[0];
        const vegTotalPrice = vegDetails.price;

        log.info('Verify cart info matches added vegetable');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe('1');
        expect(cartInfo.price).toBe(vegTotalPrice);

        log.info('Open cart popup and verify details');
        await homePage.clickOnCartIcon();
        const popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.length).toBe(1);
        expect(popupDetails[0].name).toBe(vegDetails.name);
        expect(popupDetails[0].price).toBe(vegDetails.unitPrice);
        expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(vegDetails.quantity);

        log.info('Proceed to checkout');
        await homePage.proceedToCheckout();

        log.info('Verify details in checkout table');
        const tableDetails = await cartPage.getCheckoutTableDetails();
        expect(tableDetails.length).toBe(1);
        expect(tableDetails[0].name).toBe(vegDetails.name);
        expect(tableDetails[0].price).toBe(vegDetails.unitPrice);
        expect(tableDetails[0].quantity).toBe(vegDetails.quantity);
        expect(tableDetails[0].total).toBe(vegTotalPrice);
        expect(tableDetails[0].image.toLowerCase()).toContain(veg.name.toLowerCase());

        log.info('Verify summary details');
        const checkoutSummaryDetails = await cartPage.getCheckoutSummaryDetails();
        expect(checkoutSummaryDetails.noOfItems).toBe('1');
        expect(checkoutSummaryDetails.totalAmount).toBe(vegTotalPrice);
        if (checkoutSummaryDetails.discountPercent) {
            const totalAmount = Number(checkoutSummaryDetails.totalAmount);
            const discountPercent = Number(checkoutSummaryDetails.discountPercent);
            const expectedDiscountedAmount = (totalAmount * (1 - discountPercent / 100)).toFixed(2);
            expect(Number(checkoutSummaryDetails.totalAfterDiscount)).toBeCloseTo(Number(expectedDiscountedAmount), 2);
        } else {
            expect(checkoutSummaryDetails.totalAfterDiscount).toBe(checkoutSummaryDetails.totalAmount);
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

