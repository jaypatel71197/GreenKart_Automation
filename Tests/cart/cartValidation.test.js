import SelectCountryPage from '../../pageObjects/selectCountry/selectCountryPage.js';
import vegetableScenarios from '../../data/vegetables.json';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';
import CartPage  from '../../pageObjects/cart/cartPage.js';
import TermsAndConditionPage from '../../pageObjects/termsAndConditions/termsAndConditionPage.js';

const scenarioTypes = Object.freeze({
    SINGLE: 'singleVeg',
    MULTIPLE: 'multipleVeg',
    MULTI_QTY: 'multiQtyVeg',
    INVALID: 'invalidVeg'
});

const getScenarioByType = scenarioType => {
    const scenario = vegetableScenarios.scenarios.find(entry => entry.type === scenarioType);
    if (!scenario) {
        throw new Error(`Unable to find scenario for type: ${scenarioType}`);
    }
    return scenario;
};

const asItemArray = scenario => scenario.items ?? [{ name: scenario.name, quantity: scenario.quantity }];

test.describe('GreenKart Cart Page', () => {
    test.describe.configure({ mode: 'parallel', timeout: 90000 });

        const checkoutValidationCases = [
            {
                title: 'Verify checkout table details match selected vegetables and totals for multiple vegetables',
                scenarioType: scenarioTypes.MULTIPLE,
                validator: (checkoutTableDetails, addedDetails) => {
                    expect(checkoutTableDetails.length).toBe(addedDetails.length);
                    for (const expectedItem of addedDetails) {
                        const cartRow = checkoutTableDetails.find(item =>
                            item.name === expectedItem.name &&
                            item.quantity === expectedItem.quantity &&
                            item.price === expectedItem.unitPrice &&
                            item.total === expectedItem.price &&
                            item.image.toLowerCase().includes(expectedItem.vegName.toLowerCase())
                        );
                        expect(cartRow).toBeTruthy();
                    }
                }
            },
            {
                title: 'Verify checkout table details for multiQtyVeg',
                scenarioType: scenarioTypes.MULTI_QTY,
                validator: (checkoutTableDetails, addedDetails) => {
                    expect(checkoutTableDetails.length).toBe(1);
                    const checkoutTableItem = checkoutTableDetails[0];
                    const [expectedItem] = addedDetails;
                    expect(checkoutTableItem.name).toBe(expectedItem.name);
                    expect(checkoutTableItem.quantity).toBe(expectedItem.quantity);
                    expect(checkoutTableItem.price).toBe(expectedItem.unitPrice);
                    expect(checkoutTableItem.total).toBe(expectedItem.price);
                    expect(checkoutTableItem.image.toLowerCase()).toContain(expectedItem.vegName.toLowerCase());
                }
            }
        ];

    for (const { title, scenarioType, validator } of checkoutValidationCases) {
        test(title, async ({ page, log }) => {
                const homePage = new HomePage(page);
                const cartPage = new CartPage(page);
                const scenario = getScenarioByType(scenarioType);

                log.info('Navigating to GreenKart home page');
                await homePage.navigateToHome();

                const { addedDetails } = await homePage.addMultipleVegetablesToCart(asItemArray(scenario));

                log.info('Opening cart popup');
                await homePage.clickOnCartIcon();
                log.info('Proceeding to checkout');
                await homePage.proceedToCheckout();

                log.info('Getting checkout table details');
                const checkoutTableDetails = await cartPage.getCheckoutTableDetails();
                validator(checkoutTableDetails, addedDetails);
            });
    }

        const summaryValidationCases = [
            {
                title: 'Verify summary details with selected details for multiple vegetables',
                scenarioType: scenarioTypes.MULTIPLE,
                expectedItemCount: scenario => scenario.items.length.toString()
            },
            {
                title: 'Verify summary details with selected details for single vegetable with multiple quantity',
                scenarioType: scenarioTypes.MULTI_QTY,
                expectedItemCount: () => '1'
            }
        ];

    for (const { title, scenarioType, expectedItemCount } of summaryValidationCases) {
        test(title, async ({ page, log }) => {
                const homePage = new HomePage(page);
                const cartPage = new CartPage(page);
                const scenario = getScenarioByType(scenarioType);

                log.info('Navigating to GreenKart home page');
                await homePage.navigateToHome();

                const { totalPrice } = await homePage.addMultipleVegetablesToCart(asItemArray(scenario));

                log.info('Opening cart popup');
                await homePage.clickOnCartIcon();
                log.info('Proceeding to checkout');
                await homePage.proceedToCheckout();

                log.info('Getting summary details');
                const summary = await cartPage.getCheckoutSummaryDetails();

                const itemExpectation = expectedItemCount(scenario);
                const grandTotal = Number(totalPrice);

                expect(summary.noOfItems).toBe(itemExpectation);
                expect(Number(summary.totalAmount)).toBe(grandTotal);
                const discountPercent = Number(summary.discount);
                const expectedDiscountedAmount = grandTotal * (1 - discountPercent / 100);
                if (discountPercent === 0) {
                    expect(Number(summary.totalAfterDiscount)).toBe(grandTotal);
                } else {
                    expect(Number(summary.totalAfterDiscount)).toBe(expectedDiscountedAmount);
                }
            });
    }

    test('Verify summary error type message is visible while user tries to click on proceed button without checking agree to terms check box', async ({ page, log }) => {
            const homePage = new HomePage(page);
            const cartPage = new CartPage(page);
            const selectCountryPage = new SelectCountryPage(page);
            const vegName = getScenarioByType(scenarioTypes.SINGLE).name;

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
            const vegName = getScenarioByType(scenarioTypes.SINGLE).name;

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
            const vegName = getScenarioByType(scenarioTypes.SINGLE).name;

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

});