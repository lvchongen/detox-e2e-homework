import { launchFreshApp } from '../helpers/app';
import { testProducts } from '../data/products';
import { HomePage } from '../pages/HomePage';

describe('Smoke', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  it('loads the home screen with seeded products', async () => {
    await HomePage.waitForLoaded();
    await HomePage.expectProductVisible(testProducts.hoodie);
  });
});
