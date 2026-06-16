import { by, element } from 'detox';
import { TestProduct } from '../data/products';
import { BasePage } from '../pages/BasePage';

export class ProductCard {
  static matcher(product: TestProduct) {
    return by.id(`home.product-card.${product.handle}`);
  }

  static titleMatcher(product: TestProduct) {
    return by.id(`home.product-title.${product.handle}`);
  }

  static byProduct(product: TestProduct) {
    return element(this.matcher(product));
  }

  static async expectVisible(product: TestProduct) {
    await BasePage.expectVisible(this.matcher(product));
    await BasePage.expectVisible(this.titleMatcher(product));
  }

  static async scrollTo(product: TestProduct, listMatcher = by.id('home.product-list')) {
    await element(listMatcher).scrollTo('top');
    await BasePage.scrollUntilVisible(
      this.matcher(product),
      listMatcher,
      'down',
      250,
      50,
    );
  }

  static async open(product: TestProduct) {
    await this.scrollTo(product);
    await element(this.matcher(product)).tap();
  }
}
