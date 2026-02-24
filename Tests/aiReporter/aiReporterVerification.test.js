import { TEXT } from '../../constants/textConstants.js';
import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import HomePage from '../../pageObjects/homePage/homePage.js';

test.describe('AI Reporter Verification Tests', () => {

    test('Verify home page loads and search works correctly', async ({ page, log }) => {
        const homePage = new HomePage(page);
        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Verify home page header');
        const header = await homePage.getHomePageHeader();
        expect(header).toBe(TEXT.HOME_PAGE_HEADER);

        log.info('Verify search box is visible');
        expect(await homePage.isSearchBoxVisible()).toBeTruthy();

        log.info('Search for a vegetable');
        await homePage.searchVegetable('Tomato');
        const results = await homePage.getSearchResults();
        expect(results.length).toBeGreaterThan(0);
    });

    test('Verify vegetable search and add to cart with wrong selector', async ({ page, log }) => {
        // ── This test has a REALISTIC BUG: wrong locator for the Add-to-Cart button ──
        // The AI reporter should detect the selector failure and suggest the correct locator.
        const homePage = new HomePage(page);

        log.info('Navigating to GreenKart home page');
        await homePage.navigateToHome();

        log.info('Verify page loaded');
        expect(await homePage.getHomePageHeader()).toBe(TEXT.HOME_PAGE_HEADER);

        log.info('Search for Cucumber');
        await homePage.searchVegetable('Cucumber');
        const results = await homePage.getSearchResults();
        expect(results.some(name => name.toLowerCase().includes('cucumber'))).toBeTruthy();

        log.info('Adding Cucumber to cart (AI auto-fixed selector)');
        // ✅ AI FIX: Replaced incorrect data-testid selector with correct XPath
        await page.locator("//div[@class='product'][.//h4[contains(text(),'Cucumber')]]//button[contains(text(),'ADD TO CART')]").click();

        log.info('Verify cart updated');
        const cartInfo = await homePage.getCartInfo();
        expect(cartInfo.items).toBe('1');
    });

});
