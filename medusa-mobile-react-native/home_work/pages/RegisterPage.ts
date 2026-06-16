import { by, element } from 'detox';
import { BasePage } from './BasePage';

export class RegisterPage extends BasePage {
  static screen = by.id('register.screen');
  static firstNameInput = by.id('register.first-name-input');
  static lastNameInput = by.id('register.last-name-input');
  static emailInput = by.id('register.email-input');
  static passwordInput = by.id('register.password-input');
  static submitButton = by.id('register.submit-button');

  static async waitForLoaded() {
    await this.waitForElement(this.screen);
  }

  static async register(
    firstName: string,
    lastName: string,
    email: string,
    password: string,
  ) {
    await element(this.firstNameInput).replaceText(firstName);
    await element(this.lastNameInput).replaceText(lastName);
    await element(this.emailInput).replaceText(email);
    await element(this.passwordInput).replaceText(password);
    await element(this.passwordInput).tapReturnKey();
    await this.waitForElement(this.submitButton);
    await element(this.submitButton).tap();
  }
}
