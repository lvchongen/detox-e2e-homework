import { by, element } from 'detox';
import { BasePage } from './BasePage';

export class AddressListPage extends BasePage {
  static screen = by.id('address-list.screen');
  static addButton = by.id('address-list.add-button');
  static scrollView = by.id('address-list.scroll-view');

  static addressCardByText(addressText: string) {
    return by.id('address.list-item').withDescendant(by.text(addressText));
  }

  static editButtonByText(addressText: string) {
    return by.id('address.edit-button').withAncestor(
      this.addressCardByText(addressText),
    );
  }

  static deleteButtonByText(addressText: string) {
    return by.id('address.delete-button').withAncestor(
      this.addressCardByText(addressText),
    );
  }

  static async waitForLoaded() {
    await this.waitForElement(this.addButton);
  }

  static async openAddAddress() {
    await this.waitForElement(this.addButton);
    await element(this.addButton).tap();
  }

  static async expectAddressVisible(addressText: string) {
    await this.waitForLoaded();
    await this.scrollUntilVisible(this.addressCardByText(addressText), this.scrollView);
    await this.expectVisible(by.text(addressText));
  }

  static async openEditAddressByText(addressText: string) {
    await this.waitForLoaded();
    await this.scrollUntilVisible(by.text(addressText), this.scrollView);
    await element(this.editButtonByText(addressText)).tap();
  }

  static async deleteAddressByText(addressText: string) {
    await this.waitForLoaded();
    await this.scrollUntilVisible(by.text(addressText), this.scrollView);
    await element(this.deleteButtonByText(addressText)).tap();
  }

  static async expectAddressNotVisible(address1: string) {
    await this.waitForLoaded();
    await this.expectNotVisible(by.text(address1));
  }
}
