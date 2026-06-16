import { by, element } from 'detox';
import { BasePage } from './BasePage';
import { AddressInput } from './AddressFormPage';

type CheckoutAddressInput = AddressInput & {
  countryLabel?: string;
};

export class CheckoutPage extends BasePage {
  static screen = by.id('checkout.screen');
  static scrollView = by.id('checkout.scroll-view');
  static emailInput = by.id('checkout.email-input');
  static shippingFirstNameInput = by.id('checkout.shipping.first_name-input');
  static shippingLastNameInput = by.id('checkout.shipping.last_name-input');
  static shippingAddress1Input = by.id('checkout.shipping.address_1-input');
  static shippingPostalCodeInput = by.id('checkout.shipping.postal_code-input');
  static shippingCityInput = by.id('checkout.shipping.city-input');
  static shippingProvinceInput = by.id('checkout.shipping.province-input');
  static shippingCountryCodePicker = by.id(
    'checkout.shipping.country_code-picker',
  );
  static shippingPhoneInput = by.id('checkout.shipping.phone-input');
  static continueButton = by.id('checkout.continue-button');
  static deliveryStep = by.id('checkout.delivery-step');
  static shippingMethod = by.id('checkout.shipping-method');
  static paymentStep = by.id('checkout.payment-step');
  static paymentMethod = by.id('checkout.payment-method');
  static paymentMethodDetails = by.id('checkout.payment-method-details');
  static reviewStep = by.id('checkout.review-step');
  static reviewShippingMethodValue = by.id(
    'checkout.review-shipping-method-value',
  );
  static reviewPaymentMethodValue = by.id(
    'checkout.review-payment-method-value',
  );

  static shippingMethodByText(methodText: string) {
    return by.id('checkout.shipping-method').withDescendant(by.text(methodText));
  }

  static paymentMethodByText(methodText: string) {
    return by.id('checkout.payment-method').withDescendant(by.text(methodText));
  }

  static async waitForLoaded() {
    await this.waitForElement(this.screen);
    await this.waitForElement(this.continueButton);
  }

  static async scrollToFormField(matcher: Detox.NativeMatcher) {
    await this.scrollUntilVisible(matcher, this.scrollView, 'down', 250, 50);
  }

  static async scrollDownToFormField(matcher: Detox.NativeMatcher) {
    await element(this.scrollView).scroll(500, 'down', 0.5, 0.8);
    await this.waitForElement(matcher, 10000);
  }

  static async fillShippingAddress(
    email: string,
    address: CheckoutAddressInput,
  ) {
    await this.waitForLoaded();
    await this.scrollUntilVisible(this.emailInput, this.scrollView, 'up');
    await element(this.emailInput).replaceText(email);
    await element(this.shippingFirstNameInput).replaceText(address.firstName);
    await element(this.shippingLastNameInput).replaceText(address.lastName);
    await element(this.shippingAddress1Input).replaceText(address.address1);
    await element(this.shippingAddress1Input).tapReturnKey();
    await this.scrollToFormField(this.shippingPostalCodeInput);
    await element(this.shippingPostalCodeInput).replaceText(address.postalCode);
    await element(this.shippingCityInput).replaceText(address.city);
    await this.scrollToFormField(this.shippingProvinceInput);
    await element(this.shippingProvinceInput).replaceText(address.province);
    await element(this.shippingProvinceInput).tapReturnKey();
    await this.scrollDownToFormField(this.shippingCountryCodePicker);
    await element(this.shippingCountryCodePicker).setColumnToValue(
      0,
      address.countryLabel ?? address.countryCode,
    );
    await this.scrollDownToFormField(this.shippingPhoneInput);
    await element(this.shippingPhoneInput).replaceText(address.phone);
  }

  static async continueToDelivery() {
    await this.waitForElement(this.continueButton);
    await element(this.continueButton).tap();
  }

  static async fillShippingAddressAndContinue(
    email: string,
    address: CheckoutAddressInput,
  ) {
    await this.fillShippingAddress(email, address);
    await this.continueToDelivery();
  }

  static async expectDeliveryStepLoaded() {
    await this.waitForElement(this.deliveryStep);
  }

  static async selectShippingMethodByText(methodText: string) {
    await this.expectDeliveryStepLoaded();
    await this.scrollUntilVisible(
      this.shippingMethodByText(methodText),
      this.scrollView,
    );
    await element(this.shippingMethodByText(methodText)).tap();
  }

  static async continueToPayment() {
    await this.waitForElement(this.continueButton);
    await element(this.continueButton).tap();
  }

  static async expectPaymentStepLoaded() {
    await this.waitForElement(this.paymentStep);
  }

  static async selectPaymentMethodByText(methodText: string) {
    await this.expectPaymentStepLoaded();
    await this.scrollUntilVisible(
      this.paymentMethodByText(methodText),
      this.scrollView,
    );
    await element(this.paymentMethodByText(methodText)).tap();
  }

  static async expectPaymentMethodDetailsVisible() {
    await this.waitForElement(this.paymentMethodDetails);
  }

  static async continueToReview() {
    await this.waitForElement(this.continueButton);
    await element(this.continueButton).tap();
  }

  static async expectReviewStepLoaded() {
    await this.waitForElement(this.reviewStep);
  }

  static async expectReviewShippingMethod(methodText: string) {
    await this.expectReviewStepLoaded();
    await this.scrollUntilVisible(this.reviewShippingMethodValue, this.scrollView);
    await this.expectText(this.reviewShippingMethodValue, methodText);
  }

  static async expectReviewPaymentMethod(methodText: string) {
    await this.expectReviewStepLoaded();
    await this.scrollUntilVisible(this.reviewPaymentMethodValue, this.scrollView);
    await this.expectText(this.reviewPaymentMethodValue, methodText);
  }

  static async placeOrder() {
    await this.waitForElement(this.continueButton);
    await element(this.continueButton).tap();
  }
}
