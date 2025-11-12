import { test as base, expect } from '@playwright/test';
import { extendTestWithLogger } from '../../utils/helpers/testWithLogger.js';
const test = extendTestWithLogger(base);
import LoginPage from '../../pageObjects/authPages/loginPage.js';
import UserDataFactory from '../../dataFactories/userDataFactory.js';
import { TEXT } from '../../constants/textConstants.js';

test.describe('Login Tests', () => {
  let loginPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    const loaded = await loginPage.navigateToLoginPage();
    expect(loaded).toBe(true);
  });

  test('Verify login with invalid email', async () => {
    const testUser = UserDataFactory.getData('invalidEmail');
    await loginPage.login(testUser);
    expect(await loginPage.isInvalidLoginErrorVisible()).toBe(true);
    const errorMessage = await loginPage.getErrorMessageText();
    expect(errorMessage).toBeTruthy();
  });

  test('Verify login with wrong password', async () => {
    const testUser = UserDataFactory.getData('invalidCredentials');
    await loginPage.login(testUser);
    expect(await loginPage.isInvalidLoginErrorVisible()).toBe(true);
    const errorMessage = await loginPage.getErrorMessageText();
    expect(errorMessage).toBeTruthy();
  });

  test('Verify login with empty credentials', async () => {
    const testUser = UserDataFactory.getData('empty');
    await loginPage.login(testUser);
    expect(await loginPage.isInvalidLoginErrorVisible()).toBe(true);
    const errorMessage = await loginPage.getErrorMessageText();
    expect(errorMessage).toBeTruthy();
  });

  test('Verify navigation to forgot password', async () => {
    await loginPage.clickOnForgotPasswordLink();
    await loginPage.isResetPasswordPopupVisible();
    expect(await loginPage.isResetPasswordPopupVisible()).toBe(true);
  });

  test('Verify navigation to signup page', async () => {
    await loginPage.clickOnSignupLink();
    const currentUrl = await loginPage.getCurrentUrl();
    expect(currentUrl).toContain(TEXT.SIGNUP_SEGMENT);
  });
});