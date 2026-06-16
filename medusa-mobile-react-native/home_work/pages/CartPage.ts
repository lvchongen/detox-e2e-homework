import { by, element, waitFor } from 'detox';
import { BasePage } from './BasePage';
import { TestProduct } from '../data/products';

export class CartPage extends BasePage {
  static screen = by.id('cart.screen');
  static scrollView = by.id('cart.scroll-view');
  static checkoutButton = by.id('cart.checkout-button');
  static emptyMessage = by.id('cart.empty-message');
  static item = by.id('cart.item');
  static quantity = by.id('cart.item-quantity');
  static incrementButton = by.id('cart.item-quantity-increment');
  static decrementButton = by.id('cart.item-quantity-decrement');
  static deleteButton = by.id('cart.item-delete-button');
  static lineTotal = by.id('cart.item-line-total');
  static summarySubtotal = by.id('cart.summary-value.item_subtotal');
  static summaryTotal = by.id('cart.summary-value.total');

  static itemByText(productText: string) {
    return by.id('cart.item').withDescendant(by.text(productText));
  }

  static quantityByText(productText: string) {
    return by.id('cart.item-quantity').withAncestor(this.itemByText(productText));
  }

  static incrementButtonByText(productText: string) {
    return by.id('cart.item-quantity-increment').withAncestor(
      this.itemByText(productText),
    );
  }

  static decrementButtonByText(productText: string) {
    return by.id('cart.item-quantity-decrement').withAncestor(
      this.itemByText(productText),
    );
  }

  static deleteButtonByText(productText: string) {
    return by.id('cart.item-delete-button').withAncestor(
      this.itemByText(productText),
    );
  }

  static lineTotalByText(productText: string) {
    return by.id('cart.item-line-total').withAncestor(this.itemByText(productText));
  }

  static async waitForLoaded() {
    await this.waitForElement(this.scrollView, 60000);
  }

  static async expectProduct(product: TestProduct) {
    await this.expectItemVisibleByText(product.title);
  }

  static async expectItemVisibleByText(productText: string) {
    await this.waitForLoaded();
    await this.scrollUntilVisible(this.itemByText(productText), this.scrollView);
    await this.expectVisible(by.text(productText));
  }

  static async expectQuantity(product: TestProduct, quantity: string) {
    await this.expectQuantityByText(product.title, Number(quantity));
  }

  static async expectQuantityByText(productText: string, quantity: number) {
    await this.waitForText(this.quantityByText(productText), String(quantity));
  }

  static async updateQuantityByText(productText: string, quantity: number) {
    await this.expectItemVisibleByText(productText);
    let currentQuantity = Number(await this.getElementText(this.quantityByText(productText)));

    while (currentQuantity < quantity) {
      await element(this.incrementButtonByText(productText)).tap();
      currentQuantity += 1;
      await this.expectQuantityByText(productText, currentQuantity);
    }

    while (currentQuantity > quantity) {
      await element(this.decrementButtonByText(productText)).tap();
      currentQuantity -= 1;
      await this.expectQuantityByText(productText, currentQuantity);
    }
  }

  static async deleteItemByText(productText: string) {
    await this.expectItemVisibleByText(productText);
    await element(this.deleteButtonByText(productText)).tap();
    await waitFor(element(this.itemByText(productText)))
      .not.toBeVisible()
      .withTimeout(10000);
  }

  static async removeItem(product: TestProduct) {
    await this.deleteItemByText(product.title);
  }

  static async expectLineTotalByText(
    productText: string,
    unitPrice: number,
    quantity: number,
    currencyCode: string,
  ) {
    const expectedTotal = this.formatPrice(unitPrice * quantity, currencyCode);
    await this.waitForText(this.lineTotalByText(productText), expectedTotal);
  }

  static async expectProductLineTotal(product: TestProduct, quantity: number) {
    await this.expectLineTotalByText(
      product.title,
      product.unitPrice,
      quantity,
      product.currencyCode,
    );
  }

  static async expectSummaryTotal(expectedTotal: number, currencyCode: string) {
    const expectedText = this.formatPrice(expectedTotal, currencyCode);
    await this.waitForText(this.summarySubtotal, expectedText);
    await this.waitForText(this.summaryTotal, expectedText);
  }

  static async goToCheckout() {
    await this.waitForElement(this.checkoutButton);
    await element(this.checkoutButton).tap();
  }

  static async expectEmpty() {
    await this.waitForElement(this.emptyMessage);
  }
}
