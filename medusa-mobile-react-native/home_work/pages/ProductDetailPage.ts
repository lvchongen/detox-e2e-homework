import { by, element } from 'detox';
import { BasePage } from './BasePage';
import { TestProduct } from '../data/products';

export class ProductDetailPage extends BasePage {
  static screen = by.id('product.screen');
  static title = by.id('product.title');
  static addToCartButton = by.id('product.add-to-cart-button');
  static viewCartButton = by.id('product.view-cart-button');
  static backButton = by.id('product.back-button');
  static scrollView = by.id('product.scroll-view');

  static async waitForLoaded() {
    await this.waitForElement(this.title);
  }

  static async expectProduct(product: TestProduct) {
    await this.waitForLoaded();
    await this.expectText(this.title, product.title);
  }

  static option(name: string, value: string) {
    const optionName = name.toLowerCase().replace(/\s+/g, '-');
    const optionValue = value.toLowerCase().replace(/\s+/g, '-');
    return by.id(`product.option.${optionName}.${optionValue}`);
  }

  static async selectOption(name: string, value: string) {
    await this.scrollAndTap(this.option(name, value), this.scrollView);
  }

  static async selectOptions(product: TestProduct) {
    for (const [name, value] of Object.entries(product.options)) {
      await this.selectOption(name, value);
    }
  }

  static async addToCart() {
    await this.waitForElement(this.addToCartButton, 10000);
    await element(this.addToCartButton).tap();
  }

  static async viewCart() {
    await this.waitForElement(this.viewCartButton, 15000);
    await element(this.viewCartButton).tap();
  }

  static async goBack() {
    await this.waitForElement(this.backButton);
    await element(this.backButton).tap();
  }
}
