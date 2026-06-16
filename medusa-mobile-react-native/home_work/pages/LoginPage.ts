import { by, element } from 'detox';
import { BasePage } from './BasePage';
import { testUsers } from '../data/users';

export class LoginPage extends BasePage {
  static screen = by.id('login.screen');
  static emailInput = by.id('login.email-input');
  static passwordInput = by.id('login.password-input');
  static submitButton = by.id('login.submit-button');
  static registerButton = by.id('login.register-button');

  static async waitForLoaded() {
    await this.waitForElement(this.screen);
  }

  static async goToRegister() {
    await element(this.registerButton).tap();
  }

  static async login(user = testUsers.existingCustomer) {
    await this.waitForLoaded();
    await element(this.emailInput).replaceText(user.email);
    await element(this.passwordInput).replaceText(user.password);
    await element(this.submitButton).tap();
  }
}
