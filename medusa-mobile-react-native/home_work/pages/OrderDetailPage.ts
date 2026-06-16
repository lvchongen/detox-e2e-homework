import { by } from 'detox';
import { BasePage } from './BasePage';
import { TestProduct } from '../data/products';

export class OrderDetailPage extends BasePage {
  static screen = by.id('order-detail.screen');
  static scrollView = by.id('order-detail.scroll-view');
  static orderId = by.id('order-detail.order-id');
  static status = by.id('order-detail.status');
  static shippingAddress1 = by.id('order-detail.shipping-address-1');
  static email = by.id('order-detail.email');
  static shippingMethod = by.id('order-detail.shipping-method');
  static summarySubtotal = by.id('order-detail.summary-subtotal');
  static summaryTotal = by.id('order-detail.summary-total');

  static itemByText(productText: string) {
    return by.id('order-detail.item').withDescendant(by.text(productText));
  }

  static itemLineTotalByText(productText: string) {
    return by.id('order-detail.item-line-total').withAncestor(
      this.itemByText(productText),
    );
  }

  static async waitForLoaded() {
    await this.waitForElement(this.screen, 30000);
    await this.waitForElement(this.orderId, 30000);
  }

  static async expectItemVisible(product: TestProduct) {
    await this.scrollUntilVisible(this.itemByText(product.title), this.scrollView);
    await this.expectVisible(by.text(product.title));
  }

  static async expectItemNotPresent(product: TestProduct) {
    await this.expectNotExist(this.itemByText(product.title));
  }

  static async expectItemLineTotal(product: TestProduct, quantity: number) {
    const expectedTotal = this.formatPrice(
      product.unitPrice * quantity,
      product.currencyCode,
    );
    await this.expectText(this.itemLineTotalByText(product.title), expectedTotal);
  }

  static async expectShippingAddress(address1: string) {
    await this.scrollUntilVisible(this.shippingAddress1, this.scrollView);
    await this.expectText(this.shippingAddress1, address1);
  }

  static async expectEmail(email: string) {
    await this.scrollUntilVisible(this.email, this.scrollView);
    await this.expectText(this.email, email);
  }

  static async expectShippingMethod(methodText: string) {
    await this.scrollUntilVisible(this.shippingMethod, this.scrollView);
    const actualMethod = await this.getElementText(this.shippingMethod);
    if (!actualMethod.includes(methodText)) {
      throw new Error(`Expected shipping method to include ${methodText}, got ${actualMethod}`);
    }
  }

  static async expectSummarySubtotal(amount: number, currencyCode: string) {
    const expectedSubtotal = this.formatPrice(amount, currencyCode);
    await this.scrollUntilVisible(this.summarySubtotal, this.scrollView);
    await this.expectText(this.summarySubtotal, expectedSubtotal);
  }

  static async expectSummaryTotal(amount: number, currencyCode: string) {
    const expectedTotal = this.formatPrice(amount, currencyCode);
    await this.scrollUntilVisible(this.summaryTotal, this.scrollView);
    await this.waitForText(this.summaryTotal, expectedTotal);
  }
}
