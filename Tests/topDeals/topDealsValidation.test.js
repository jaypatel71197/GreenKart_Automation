import { test, expect } from '@playwright/test';
import HomePage from '../../pageObjects/homePage/homePage.js';
import TopDealsPage from '../../pageObjects/TopDeals/topDealsPage.js';

test('Navigate to Top Deals and print table data', async ({ page }) => {
    const homePage = new HomePage(page);
    await homePage.navigateToHome();
    const [newPage] = await Promise.all([
        page.context().waitForEvent('page'),
        homePage.clickonTopDealsLink()
    ]);
    const topDealsPage = new TopDealsPage(newPage);
    await newPage.waitForLoadState('domcontentloaded');
    const vegetableTableData = await topDealsPage.getVegetableData();
    console.log('Vegetable Table Data:', vegetableTableData);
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
    const firstPageVegetableData = await topDealsPage.getVegetableData();
    await topDealsPage.clickOnNextButton();
    const nextPageVegetableData = await topDealsPage.getVegetableData();
    expect(firstPageVegetableData).not.toEqual(nextPageVegetableData);
    await topDealsPage.clickOnPreviousButton();
    const previousPageVegetableData = await topDealsPage.getVegetableData();
    expect(firstPageVegetableData).toEqual(previousPageVegetableData);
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
    await topDealsPage.searchVegetables('Tomato');
    const tomatoFilteredVegetableData = await topDealsPage.getVegetableData();
    expect(tomatoFilteredVegetableData.some(item => item.vegName.toLowerCase().includes('tomato'))).toBeTruthy();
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
    const unsortedVegetableData = await topDealsPage.getVegetableData();
    await newPage.click(topDealsPage.locators.decendingSortIcon);
    const sortedVegetableData = await topDealsPage.getVegetableData();
    expect(unsortedVegetableData).not.toEqual(sortedVegetableData);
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
    const defaultPageSizeVegetableData = await topDealsPage.getVegetableData();
    await topDealsPage.clickOnPageSizeDropDown();
    await newPage.selectOption(topDealsPage.locators.pageSizeDropDown, { index: 1 });
    const updatedPageSizeVegetableData = await topDealsPage.getVegetableData();
    expect(defaultPageSizeVegetableData).not.toEqual(updatedPageSizeVegetableData);
});
