import { launchFreshApp } from '../helpers/app';
import { testProducts } from '../data/products';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';

describe('Product browsing', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  it('opens a seeded product detail page from the home catalog', async () => {
    await HomePage.waitForLoaded();
    await HomePage.openProduct(testProducts.hoodie);
    await ProductDetailPage.expectProduct(testProducts.hoodie);
  });
});
