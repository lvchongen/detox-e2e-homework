import { by, element } from 'detox';
import { BasePage } from './BasePage';
import { TestProduct } from '../data/products';
import { ProductCard } from '../components/ProductCard';

export class HomePage extends BasePage {
  static screen = by.id('home.screen');
  static productList = by.id('home.product-list');
  static cartButton = by.id('home.cart-button');
  static profileButton = by.id('home.profile-button');

  static async waitForLoaded() {
    await this.waitForElement(this.productList);
  }

  static async goToCart() {
    await element(this.cartButton).tap();
  }

  static async expectProductVisible(product: TestProduct) {
    await ProductCard.scrollTo(product, this.productList);
  }

  static async openProduct(product: TestProduct) {
    await ProductCard.open(product);
  }
}
