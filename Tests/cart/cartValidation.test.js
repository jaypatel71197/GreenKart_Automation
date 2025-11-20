import SelectCountryPage from '../../pageObjects/selectCountry/selectCountryPage.js';
import VegetableCartDataFactory from '../../dataFactories/vegetableCartDataFactory.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';
import CartPage  from '../../pageObjects/cart/cartPage.js';
import TermsAndConditionPage from '../../pageObjects/termsAndConditions/termsAndConditionPage.js';
import TopDealsPage from '../../pageObjects/TopDeals/topDealsPage.js';

    test.describe('GreenKart Cart Page', () => {

        test('Verify checkout table details match selected vegetables and totals for multiple vegetables', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const vegetableData = VegetableCartDataFactory.getData('multipleVeg');

            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();

            const { addedDetails: selectedItems} = await homePage.addMultipleVegetablesToCart(vegetableData.items, log);

            log.info('Opening cart popup');
            await homePage.clickOnCartIcon();
            log.info('Proceeding to checkout');
            await homePage.proceedToCheckout();

            log.info('Getting checkout table details');
            const checkoutTableDetails = await cartPage.getCheckoutTableDetails();
            expect(checkoutTableDetails.length).toBe(selectedItems.length);

            for (const selected of selectedItems) {
                log.info(`Verifying checkout details for: ${selected.name}`);
                const found = checkoutTableDetails.find(item =>
                    item.name === selected.name &&
                    item.quantity === selected.quantity &&
                    item.price === selected.unitPrice &&
                    item.total === selected.price &&
                    item.image.toLowerCase().includes(selected.vegName.toLowerCase())
                );
                expect(found).toBeTruthy();
            }

        });

        test('Verify checkout table details for multiQtyVeg', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const vegetableData = VegetableCartDataFactory.getData('multiQtyVeg');
            const veg = vegetableData.items[0];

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
            await homePage.proceedToCheckout();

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

        });

        test('Verify summary details with selected details for multiple vegetables', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const vegetableData = VegetableCartDataFactory.getData('multipleVeg');

            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();

            const { addedDetails: selectedItems, totalPrice: grandTotal } = await homePage.addMultipleVegetablesToCart(vegetableData.items, log);

            log.info('Opening cart popup');
            await homePage.clickOnCartIcon();
            log.info('Proceeding to checkout');
            await homePage.proceedToCheckout();

            log.info('Getting summary details');
            const summary = await cartPage.getCheckoutSummaryDetails();
            console.log('Checkout Summary:', summary);

            expect(summary.noOfItems).toBe(vegetableData.items.length.toString());
            expect(Number(summary.totalAmount)).toBe(grandTotal);
                const discountPercent = Number(summary.discount);
                const expectedDiscountedAmount = grandTotal * (1 - discountPercent / 100);
                if (discountPercent === 0) {
                    expect(Number(summary.totalAfterDiscount)).toBe(grandTotal);
                } else {
                    expect(Number(summary.totalAfterDiscount)).toBe(expectedDiscountedAmount);
                }
        });

        test('Verify summary details with selected details for single vegetable with multiple quantity', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const vegetableData = VegetableCartDataFactory.getData('multiQtyVeg');
            const veg = vegetableData.items[0];

            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();

            log.info(`Searching for vegetable: ${veg.name}`);
            await homePage.searchVegetable(veg.name);
            if (veg.quantity > 1) {
                log.info(`Increasing quantity for vegetable: ${veg.name}, times: ${veg.quantity - 1}`);
                await homePage.clickonIncreaseButton(veg.name, veg.quantity - 1);
            }
            log.info('Adding vegetable to cart');
            await homePage.clickAddToCartButton(veg.name);

            log.info('Getting vegetable details');
            const vegDetails = await homePage.getVegetableDetails(veg.name);
            const grandTotal = Number(vegDetails.price) * Number(vegDetails.quantity);

            log.info('Opening cart popup');
            await homePage.clickOnCartIcon();
            log.info('Proceeding to checkout');
            await homePage.proceedToCheckout();

            log.info('Getting summary details');
            const summary = await cartPage.getCheckoutSummaryDetails();
            console.log('Checkout Summary:', summary);

            expect(summary.noOfItems).toBe('1');
            expect(Number(summary.totalAmount)).toBe(grandTotal);
            const discountPercent = Number(summary.discount);
            const expectedDiscountedAmount = grandTotal * (1 - discountPercent / 100);
            if (discountPercent === 0) {
                expect(Number(summary.totalAfterDiscount)).toBe(grandTotal);
            } else {
                expect(Number(summary.totalAfterDiscount)).toBe(expectedDiscountedAmount);
            }
        });

        test('Verify summary error type message is visible while user tries to click on proceed button without checking agree to terms check box', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const selectCountryPage = new SelectCountryPage(page);
            const vegetableData = VegetableCartDataFactory.getData('singleVeg');
            const vegName = vegetableData.name;

            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();

            log.info('Search for vegetable and assert result');
            await homePage.searchVegetable(vegName);

            log.info('Add vegetable to cart');
            await homePage.clickAddToCartButton(vegName);

            log.info('Opening cart popup');
            await homePage.clickOnCartIcon();

            log.info('Proceeding to checkout');
            await homePage.proceedToCheckout();
            await cartPage.clickOnPlaceOrderButton();

            log.info('Trying to proceed without agreeing to terms');
            await selectCountryPage.clickProceedButton();

            log.info('Verifying error type message is visible');
            const errorMessage = await selectCountryPage.getAlertErrorMessage();
            expect(errorMessage).toBeDefined();
            expect(errorMessage.length).toBeGreaterThan(0);
        });

        test('Verify invalid promo code error message during checkout', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const vegetableData = VegetableCartDataFactory.getData('singleVeg');
            const vegName = vegetableData.name;

            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();

            log.info('Search for vegetable and click on add to cart button');
            await homePage.searchVegetable(vegName);
            await homePage.clickAddToCartButton(vegName);

            log.info('Open cart popup and click on proceed to checkout');
            await homePage.clickOnCartIcon();
            await homePage.proceedToCheckout();

            log.info('Enter invalid promo code');
            await cartPage.enterPromoCode('INVALIDCODE');
            await cartPage.clickOnApplyButton();

            log.info('Get invalid promo error text and assert');
            const errorText = await cartPage.getInvalidPromoText();
            expect(errorText).toBe('Invalid code ..!');
        });

        test('Verify Terms and Conditions page opens and text is correct from checkout flow', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const selectCountryPage = new SelectCountryPage(page);
        

            const vegetableData = VegetableCartDataFactory.getData('singleVeg');
            const vegName = vegetableData.name;

            log.info('Navigating to GreenKart home page, Search vegetable and click add to cart button');
            await homePage.navigateToHome();
            await homePage.searchVegetable(vegName);
            await homePage.clickAddToCartButton(vegName);

            log.info('Open cart popup and click on proceed to checkout button');
            await homePage.clickOnCartIcon();
            await homePage.proceedToCheckout();

            log.info('Click on Place Order button');
            await cartPage.clickOnPlaceOrderButton();

            log.info('Click on Terms and Conditions link');
            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                selectCountryPage.clickonTermsAndConditionsLink()
            ]);

            log.info('Verify Terms and Conditions page is opened and text is correct');
            const termsAndConditionPage = new TermsAndConditionPage(newPage);
            const termsText = await termsAndConditionPage.getTermsAndConditionsText();
            expect(termsText).toContain('Here the terms and condition page Click to geo back Home'); 
        });

        test('Navigate to Top Deals and print table data', async ({ page }) => {
            const homePage = new HomePage(page);
            
            await homePage.navigateToHome();

            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                homePage.clickonTopDealsLink()
            ]);

            const topDealsPage = new TopDealsPage(newPage);
            await newPage.waitForLoadState('domcontentloaded');
            const tableData = await topDealsPage.getVegetableData();
            console.log('Vegetable Table Data:', tableData);
        });

        test('Verify click on next and previous button working', async ({ page }) => {
            const homePage = new HomePage(page);

            await homePage.navigateToHome();

            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                homePage.clickonTopDealsLink()
            ]);

            const topDealsPage = new TopDealsPage(newPage);
            await newPage.waitForLoadState('domcontentloaded');

            const data1 = await topDealsPage.getVegetableData();
            await topDealsPage.clickOnNextButton();
            const data2 = await topDealsPage.getVegetableData();
            expect(data1).not.toEqual(data2);

            await topDealsPage.clickOnPreviousButton();
            const data3 = await topDealsPage.getVegetableData();
            expect(data1).toEqual(data3);
        });

        test('Verify search filters table data', async ({ page }) => {
            const homePage = new HomePage(page);
            await homePage.navigateToHome();

            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                homePage.clickonTopDealsLink()
            ]);
            const topDealsPage = new TopDealsPage(newPage);
            await newPage.waitForLoadState('domcontentloaded');

            const allData = await topDealsPage.getVegetableData();
            await topDealsPage.searchVegetables('Tomato');
            const filteredData = await topDealsPage.getVegetableData();
            expect(filteredData.some(item => item.vegName.toLowerCase().includes('tomato'))).toBeTruthy();
        });

        test('Verify sorting by Veg/fruit name changes table order', async ({ page }) => {
            const homePage = new HomePage(page);
            await homePage.navigateToHome();

            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                homePage.clickonTopDealsLink()
            ]);
            const topDealsPage = new TopDealsPage(newPage);
            await newPage.waitForLoadState('domcontentloaded');

            const dataBefore = await topDealsPage.getVegetableData();
            await newPage.click(topDealsPage.locators.decendingSortIcon);
            const dataAfter = await topDealsPage.getVegetableData();
            expect(dataBefore).not.toEqual(dataAfter);
        });

        test('Verify changing page size updates table data', async ({ page }) => {
            const homePage = new HomePage(page);
            await homePage.navigateToHome();

            const [newPage] = await Promise.all([
                page.context().waitForEvent('page'),
                homePage.clickonTopDealsLink()
            ]);
            const topDealsPage = new TopDealsPage(newPage);
            await newPage.waitForLoadState('domcontentloaded');

            const dataBefore = await topDealsPage.getVegetableData();
            await topDealsPage.clickOnPageSizeDropDown();
            await newPage.selectOption(topDealsPage.locators.pageSizeDropDown, { index: 1 }); 
            const dataAfter = await topDealsPage.getVegetableData();
            expect(dataBefore).not.toEqual(dataAfter);
        });
    });