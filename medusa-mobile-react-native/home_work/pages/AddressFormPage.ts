import { by, element } from 'detox';
import { BasePage } from './BasePage';
import { requiredAddressFieldErrors } from '../data/addresses';

export type AddressInput = {
  firstName: string;
  lastName: string;
  address1: string;
  city: string;
  province: string;
  postalCode: string;
  countryCode: string;
  phone: string;
};

export class AddressFormPage extends BasePage {
  static screen = by.id('address-form.screen');
  static scrollView = by.id('address-form.scroll-view');
  static firstNameInput = by.id('address-form.first_name-input');
  static lastNameInput = by.id('address-form.last_name-input');
  static address1Input = by.id('address-form.address_1-input');
  static cityInput = by.id('address-form.city-input');
  static provinceInput = by.id('address-form.province-input');
  static postalCodeInput = by.id('address-form.postal_code-input');
  static countryCodeInput = by.id('address-form.country_code-input');
  static phoneInput = by.id('address-form.phone-input');
  static submitButton = by.id('address-form.submit-button');

  static async waitForLoaded() {
    await this.waitForElement(this.screen);
  }

  static async addAddress(address: AddressInput) {
    await this.waitForLoaded();
    await element(this.firstNameInput).replaceText(address.firstName);
    await element(this.lastNameInput).replaceText(address.lastName);
    await element(this.address1Input).replaceText(address.address1);
    await element(this.cityInput).replaceText(address.city);
    await this.scrollUntilVisible(this.provinceInput, this.scrollView);
    await element(this.provinceInput).replaceText(address.province);
    await this.scrollUntilVisible(this.postalCodeInput, this.scrollView);
    await element(this.postalCodeInput).replaceText(address.postalCode);
    await this.scrollUntilVisible(this.countryCodeInput, this.scrollView);
    await element(this.countryCodeInput).replaceText(address.countryCode);
    await this.scrollUntilVisible(this.phoneInput, this.scrollView);
    await element(this.phoneInput).replaceText(address.phone);
    await this.waitForElement(this.submitButton);
    await element(this.submitButton).tap();
  }

  static async submitEmptyForm() {
    await this.waitForLoaded();
    await this.waitForElement(this.submitButton);
    await element(this.submitButton).tap();
  }

  static async expectRequiredFieldErrors() {
    for (const error of requiredAddressFieldErrors) {
      await this.scrollUntilVisible(by.id(error.id), this.scrollView);
      await this.expectText(by.id(error.id), error.text);
    }
  }

  static async updateAddress(address: Partial<AddressInput>) {
    await this.waitForLoaded();

    if (address.firstName !== undefined) {
      await element(this.firstNameInput).clearText();
      await element(this.firstNameInput).replaceText(address.firstName);
    }

    if (address.lastName !== undefined) {
      await element(this.lastNameInput).clearText();
      await element(this.lastNameInput).replaceText(address.lastName);
    }

    if (address.address1 !== undefined) {
      await element(this.address1Input).clearText();
      await element(this.address1Input).replaceText(address.address1);
    }

    if (address.city !== undefined) {
      await element(this.cityInput).clearText();
      await element(this.cityInput).replaceText(address.city);
    }

    if (address.province !== undefined) {
      await this.scrollUntilVisible(this.provinceInput, this.scrollView);
      await element(this.provinceInput).clearText();
      await element(this.provinceInput).replaceText(address.province);
    }

    if (address.postalCode !== undefined) {
      await this.scrollUntilVisible(this.postalCodeInput, this.scrollView);
      await element(this.postalCodeInput).clearText();
      await element(this.postalCodeInput).replaceText(address.postalCode);
    }

    if (address.countryCode !== undefined) {
      await this.scrollUntilVisible(this.countryCodeInput, this.scrollView);
      await element(this.countryCodeInput).clearText();
      await element(this.countryCodeInput).replaceText(address.countryCode);
    }

    if (address.phone !== undefined) {
      await this.scrollUntilVisible(this.phoneInput, this.scrollView);
      await element(this.phoneInput).clearText();
      await element(this.phoneInput).replaceText(address.phone);
    }

    await this.waitForElement(this.submitButton);
    await element(this.submitButton).tap();
  }
}
