import { by, element } from 'detox';

export class TabBar {
  static home = element(by.id('tab.home'));
  static profile = element(by.id('tab.profile'));

  static async goToHome() {
    await this.home.tap();
  }

  static async goToProfile() {
    await this.profile.tap();
  }
}
