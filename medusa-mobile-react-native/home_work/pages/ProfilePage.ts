import { by, element, waitFor } from 'detox';
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  static screen = by.id('profile.screen');
  static signInButton = by.id('profile.sign-in-button');
  static email = by.id('profile.email');
  static logoutButton = by.id('profile.logout-button');
  static settingsButton = by.id('profile.settings-button');
  static addressesButton = by.id('profile.addresses-button');

  static async waitForLoaded() {
    await this.waitForElement(this.screen, 60000);
  }

  static async goToLogin() {
    await this.waitForElement(this.signInButton, 5000);
    await element(this.signInButton).tap();
  }

  static async logout() {
    await element(this.logoutButton).tap();
    await waitFor(element(this.logoutButton)).not.toBeVisible().withTimeout(10000);
  }

  static async goToSettings() {
    await element(this.settingsButton).tap();
  }

  static async goToAddresses() {
    await this.waitForElement(this.addressesButton);
    await element(this.addressesButton).tap();
  }

  static async expectEmail(email: string) {
    await this.expectText(this.email, email);
  }

  static async expectLoggedOut() {
    await this.expectVisible(this.signInButton);
  }
}
