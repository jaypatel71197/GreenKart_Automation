import vegetableScenarios from '../../data/vegetables.json';
import { TEXT } from '../../constants/textConstants.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';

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

test.describe('GreenKart Home Page', () => {
    test.describe.configure({ mode: 'parallel' });

    test('Verify home page load successfully', async ({ page, log }) => {
        const homePage = new HomePage(page);
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Verify home page opens successfully');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();
    });

    const searchValidationTestCases = [
        {
            title: 'Verify search results are displayed correctly',
            scenarioType: scenarioTypes.SINGLE,
            validator: async ({ homePage, scenario }) => {
                await homePage.searchVegetable(scenario.name);
                const results = await homePage.getSearchResults();
                expect(results.some(name => name.toLowerCase().includes(scenario.name.toLowerCase()))).toBeTruthy();
            }
        },
        {
            title: 'Verify invalid vegetable search gets no results',
            scenarioType: scenarioTypes.INVALID,
            validator: async ({ homePage, scenario }) => {
                await homePage.searchVegetable(scenario.name);
                const noResultMessage = await homePage.getNoResultMessage();
                expect(noResultMessage).toContain(TEXT.NO_RESULT_FOUND);
            }
        }
    ];

    for (const { title, scenarioType, validator } of searchValidationTestCases) {
        test(title, async ({ page, log }) => {
            const homePage = new HomePage(page);
            const scenario = getScenarioByType(scenarioType);
            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();
            log.info(`Executing search validation for scenario: ${scenarioType}`);
            await validator({ homePage, scenario });
        });
    }

    const cartInfoValidationCases = [
        {
            title: 'Verify user can add single vegetable to cart',
            scenarioType: scenarioTypes.SINGLE,
            prepareExpectations: async ({ homePage, scenario }) => {
                await homePage.searchVegetable(scenario.name);
                await homePage.clickAddToCartButton(scenario.name);
                const vegDetails = await homePage.getVegetableDetails(scenario.name);
                return {
                    expectedItems: vegDetails.quantity.toString(),
                    expectedPrice: vegDetails.price.toString()
                };
            }
        },
        {
            title: 'Verify user can add multiple vegetables to cart',
            scenarioType: scenarioTypes.MULTIPLE,
            prepareExpectations: async ({ homePage, scenario }) => {
                const { totalPrice } = await homePage.addMultipleVegetablesToCart(asItemArray(scenario));
                return {
                    expectedItems: scenario.items.length.toString(),
                    expectedPrice: totalPrice.toString()
                };
            }
        },
        {
            title: 'Verify user can add single vegetable with increased quantity to cart',
            scenarioType: scenarioTypes.MULTI_QTY,
            prepareExpectations: async ({ homePage, scenario }) => {
                const { totalPrice } = await homePage.addMultipleVegetablesToCart(asItemArray(scenario));
                return {
                    expectedItems: '1',
                    expectedPrice: totalPrice.toString()
                };
            }
        }
    ];

    for (const { title, scenarioType, prepareExpectations } of cartInfoValidationCases) {
        test(title, async ({ page, log }) => {
            const homePage = new HomePage(page);
            const scenario = getScenarioByType(scenarioType);
            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();
            const { expectedItems, expectedPrice } = await prepareExpectations({ homePage, scenario });
            log.info('Verify cart info matches expected details');
            const cartInfo = await homePage.getCartInfo();
            expect(cartInfo.items).toBe(expectedItems);
            expect(cartInfo.price).toBe(expectedPrice);
        });
    }

    const cartPopupValidationCases = [
        {
            title: 'Verify user can add multiple vegetables to cart and verify with cart popup details',
            scenarioType: scenarioTypes.MULTIPLE,
            assertion: async ({ homePage, scenario }) => {
                const { addedDetails } = await homePage.addMultipleVegetablesToCart(scenario.items);
                await homePage.clickOnCartIcon();
                const popupDetails = await homePage.getCartPopupDetails();
                expect(popupDetails.length).toBe(addedDetails.length);
                for (let i = 0; i < addedDetails.length; i++) {
                    expect(popupDetails[i].name).toBe(addedDetails[i].name);
                    expect(popupDetails[i].price).toBe(addedDetails[i].price);
                    expect(popupDetails[i].quantity.replace(/\D/g, '')).toBe(addedDetails[i].quantity);
                }
            }
        },
        {
            title: 'Verify user can add single vegetable with increased quantity to cart and verify with cart popup details',
            scenarioType: scenarioTypes.MULTI_QTY,
            assertion: async ({ homePage, scenario }) => {
                const { addedDetails } = await homePage.addMultipleVegetablesToCart(asItemArray(scenario));
                const expectedItem = addedDetails[0];
                await homePage.clickOnCartIcon();
                const popupDetails = await homePage.getCartPopupDetails();
                expect(popupDetails.length).toBe(1);
                expect(popupDetails[0].name).toBe(expectedItem.name);
                expect(popupDetails[0].price).toBe(expectedItem.price);
                expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(expectedItem.quantity);
            }
        }
    ];

    for (const { title, scenarioType, assertion } of cartPopupValidationCases) {
        test(title, async ({ page, log }) => {
            const homePage = new HomePage(page);
            const scenario = getScenarioByType(scenarioType);
            log.info('Navigating to GreenKart home page');
            await homePage.navigateToHome();
            await assertion({ homePage, scenario });
        });
    }

    test('Verify removing single vegetable from cart popup', async ({ page, log }) => {
    const homePage = new HomePage(page);
    const vegetableData = getScenarioByType(scenarioTypes.SINGLE);
    const vegName = vegetableData.name;

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Searc vegetable`);
        await homePage.searchVegetable(vegName);

        log.info('Get vegetable details');
        const vegDetails = await homePage.getVegetableDetails(vegName);

        log.info('Click on Add to Cart button');
        await homePage.clickAddToCartButton(vegName);

        log.info('Click on cart icon');
        await homePage.clickOnCartIcon();

        log.info('Verifying item is present in cart popup');
        let popupDetails = await homePage.getCartPopupDetails();
        expect(popupDetails.some(item => item.name === vegDetails.name)).toBeTruthy();

        log.info('Removing the vegetable from cart popup and verify cart is empty');
        await homePage.removeItemFromCartPopup(vegDetails.name);

        expect(await homePage.isEmptyCartVisible()).toBeTruthy();
        expect(await homePage.isproceedToCheckoutButtonDisabled()).toBeTruthy();

        log.info('Verifying cart info shows 0 items and 0 price');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items.replace(/\D/g, '')).toBe('0');
        expect(cartInfo.price.replace(/\D/g, '')).toBe('0');
    });

    test('Verify removing one vegetable from cart updates cart info', async ({ page, log }) => {
    const homePage = new HomePage(page);
    const vegetableData = getScenarioByType(scenarioTypes.MULTIPLE);

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        const { addedDetails, totalPrice } = await homePage.addMultipleVegetablesToCart(vegetableData.items);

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
        const expectedItems = (vegetableData.items.length - itemsToRemove.length).toString();
        const expectedPrice = (totalPrice - totalRemovedAmount).toString();
        expect(cartInfo.items.replace(/\D/g, '')).toBe(expectedItems);
        expect(cartInfo.price.replace(/\D/g, '')).toBe(expectedPrice);
        
    });
    
});


