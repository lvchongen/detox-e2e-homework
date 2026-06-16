import { by, element } from 'detox';
import { BasePage } from './BasePage';

export class SettingsPage extends BasePage {
  static screen = by.id('settings.screen');
  static saveButton = by.id('settings.save-button');
  static backButton = by.id('navbar.back-button');

  static async waitForLoaded() {
    await this.waitForElement(this.screen);
  }

  static async save() {
    await element(this.saveButton).tap();
  }

  static async goBack() {
    await element(this.backButton).tap();
  }
}
