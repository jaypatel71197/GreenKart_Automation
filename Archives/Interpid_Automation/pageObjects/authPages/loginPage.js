
import BasePage from '../base/basePage.js';
import { URLS } from '../../constants/urlConstants.js';

export default class LoginPage extends BasePage {
  constructor(page) {
    super(page);
    this.loginUrl = URLS.AUTH_LOGIN_PATH;

    this.locators = {
      emailInput: '#email',
      passwordInput: '#password',
      loginButton: '#submitBTN',

      forgotPasswordLink: 'label.forgot-link',
      signupLink: '.ladda-label',

      emailError: '.email-error, [data-error="email"]',
      passwordError: '.password-error, [data-error="password"]',
      generalError: '.alert-danger, .error-message',

      invalidLoginError: 'div.vt-card.error',
      resetPasswordPopup: '#modal'
    };
  }

  async navigateToLoginPage() {
    await this.navigateToUrl(this.loginUrl);
    return this.isLoginPageLoaded();
  }

  async isLoginPageLoaded() {
    const hasEmail = await this.ui.isElementVisible(this.locators.emailInput);
    const hasPassword = await this.ui.isElementVisible(this.locators.passwordInput);
    const hasButton = await this.ui.isElementVisible(this.locators.loginButton);
    return hasEmail && hasPassword && hasButton;
  }

  async login(user) {
    await this.enterEmail(user.email);
    await this.enterPassword(user.password);
    await this.clickOnLoginButton();
  }

  async enterEmail(email) {
    await this.ui.clearAndFill(this.locators.emailInput, email);
  }

  async enterPassword(password) {
    await this.ui.clearAndFill(this.locators.passwordInput, password);
  }

  async clickOnLoginButton() {
    await this.ui.clickElement(this.locators.loginButton);
  }

  async isInvalidLoginErrorVisible() {
    return this.ui.isElementVisible(this.locators.invalidLoginError, 2000);
  }

  async isResetPasswordPopupVisible() {
    return this.ui.isElementVisible(this.locators.resetPasswordPopup, 2000);
  }

  async clickOnForgotPasswordLink() {
    await this.ui.clickElement(this.locators.forgotPasswordLink);
  }

  async clickOnSignupLink() {
    await this.ui.clickElement(this.locators.signupLink);
  }

  async getErrorMessageText() {
    const emailError = await this.getFieldError(this.locators.emailError);
    if (emailError) return emailError;

    const passwordError = await this.getFieldError(this.locators.passwordError);
    if (passwordError) return passwordError;

    return this.getFieldError(this.locators.generalError);
  }

  async getFieldError(selector) {
    return this.ui.getText(selector);
  }
}
