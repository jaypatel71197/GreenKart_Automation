import vegetableScenarios from '../../data/vegetables.json';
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

        log.info('Verify home page opens successfully');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);
        expect(await homePage.isProductsWrapperVisible()).toBeTruthy();
    });

    test('Verify search results are displayed correctly', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'singleVeg');
        const vegName = vegetableData.name;

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Search for vegetable`);
        await homePage.searchVegetable(vegName);
        const results = await homePage.getSearchResults();

        log.info(`Verify Search results are displayed correctly`);
        expect(results.some(name => name.toLowerCase().includes(vegName.toLowerCase()))).toBeTruthy();
    });

     test('Verify invalid vegetable search gets no results', async ({ page, log }) => {
        const homePage = new HomePage(page);
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'invalidVeg');
        const vegName = vegetableData.name;
        await homePage.searchVegetable(vegName);

        const noResultMessage = await homePage.getNoResultMessage();
        expect(noResultMessage).toContain(TEXT.NO_RESULT_FOUND);
    });

    test('Verify user can add single vegetable to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'singleVeg');
        const vegName = vegetableData.name;
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info(`Search vegetable`);
        await homePage.searchVegetable(vegName);

        log.info('Click on Add to Cart button');
        await homePage.clickAddToCartButton(vegName);
        const vegDetails = await homePage.getVegetableDetails(vegName);

        log.info('Verify cart info matches added vegetable details');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe(vegDetails.quantity.toString());
        expect(cartInfo.price).toBe(vegDetails.price.toString());
    });

    test('Verify user can add multiple vegetables to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multipleVeg');
        await homePage.navigateToHome();

        const { addedDetails, totalPrice } = await homePage.addMultipleVegetablesToCart(vegetableData.items);

        log.info('verify cart info matches added vegetable details');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe(vegetableData.items.length.toString());
        expect(cartInfo.price).toBe(totalPrice.toString());
    });

        test('Verify user can add single vegetable with increased quantity to cart', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multiQtyVeg');
        await homePage.navigateToHome();
        const vegName = vegetableData.name;
        const vegQuantity = vegetableData.quantity;
        log.info(`Searching for vegetable: ${vegName}`);
        await homePage.searchVegetable(vegName);
        log.info(`Click on increase quantity button`);
        await homePage.clickonIncreaseButton(vegName, vegQuantity - 1);
        log.info('Click on Add to Cart button');
        await homePage.clickAddToCartButton(vegName);
        log.info('Get vegetable details');
        const vegDetails = await homePage.getVegetableDetails(vegName);
        const totalPrice = Number(vegDetails.price) * Number(vegDetails.quantity);

        log.info('Verify cart info matches added vegetable details');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe('1');
        expect(cartInfo.price).toBe(totalPrice.toString());
    });

        test('Verify user can add multiple vegetables to cart and verify with cart popup details', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multipleVeg');
        await homePage.navigateToHome();

        const { addedDetails } = await homePage.addMultipleVegetablesToCart(vegetableData.items);

        log.info('Click on cart icon');
        await homePage.clickOnCartIcon();

        log.info('Getting cart popup details and verify details with actual added details');
        const popupDetails = await homePage.getCartPopupDetails();

        expect(popupDetails.length).toBe(addedDetails.length);

        for (let i = 0; i < addedDetails.length; i++) {
            expect(popupDetails[i].name).toBe(addedDetails[i].name);
            expect(popupDetails[i].price).toBe(addedDetails[i].price);
            expect(popupDetails[i].quantity.replace(/\D/g, '')).toBe(addedDetails[i].quantity);
        }
    });
        test('Verify user can add single vegetable with increased quantity to cart and verify with cart popup details', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multiQtyVeg');
        await homePage.navigateToHome();
        const vegName = vegetableData.name;
        const vegQuantity = vegetableData.quantity;
        log.info(`Searching for vegetable: ${vegName}`);
        await homePage.searchVegetable(vegName);
        log.info(`Click on increase quantity button`);
        await homePage.clickonIncreaseButton(vegName, vegQuantity - 1);
        log.info('Click on Add to Cart button');
        await homePage.clickAddToCartButton(vegName);
        log.info('Get vegetable details');
        const vegDetails = await homePage.getVegetableDetails(vegName);

        log.info('Click on cart icon');
        await homePage.clickOnCartIcon();

        log.info('Getting cart popup details and verify details with actual added details');
        const popupDetails = await homePage.getCartPopupDetails();

        expect(popupDetails.length).toBe(1);
        expect(popupDetails[0].name).toBe(vegDetails.name);
        expect(popupDetails[0].price).toBe(vegDetails.price);
        expect(popupDetails[0].quantity.replace(/\D/g, '')).toBe(vegDetails.quantity);
    });

    test('Verify removing single vegetable from cart popup', async ({ page, log }) => {
        const homePage = new HomePage(page);
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'singleVeg');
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
        const vegetableData = vegetableScenarios.scenarios.find(s => s.type === 'multipleVeg');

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


