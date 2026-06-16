import { launchFreshApp } from '../helpers/app';
import { testProducts } from '../data/products';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { createCheckoutAddress } from '../data/addresses';
import { checkoutData } from '../data/checkout';

describe('Cart flow', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  const addProductAndOpenCart = async (product = testProducts.hoodie) => {
    await HomePage.waitForLoaded();
    await HomePage.openProduct(product);
    await ProductDetailPage.expectProduct(product);
    await ProductDetailPage.selectOptions(product);
    await ProductDetailPage.addToCart();
    await ProductDetailPage.viewCart();
    await CartPage.expectProduct(product);
  };

  const addProductAndOpenCheckout = async (product = testProducts.hoodie) => {
    await addProductAndOpenCart(product);
    await CartPage.goToCheckout();
    await CheckoutPage.waitForLoaded();
  };

  const continueToDelivery = async () => {
    const address = createCheckoutAddress();
    await CheckoutPage.fillShippingAddressAndContinue(
      checkoutData.customer.email,
      address,
    );
    await CheckoutPage.expectDeliveryStepLoaded();
  };

  const continueToPayment = async () => {
    await continueToDelivery();
    await CheckoutPage.selectShippingMethodByText(
      checkoutData.shippingMethods.standard,
    );
    await CheckoutPage.continueToPayment();
    await CheckoutPage.expectPaymentStepLoaded();
  };

  it('adds a product variant to the cart', async () => {
    const product = testProducts.hoodie;

    await addProductAndOpenCart(product);
    await CartPage.expectQuantity(product, '1');
    await CartPage.expectProductLineTotal(product, 1);
    await CartPage.expectSummaryTotal(product.unitPrice, product.currencyCode);
  });

  it('updates product quantity and recalculates cart totals', async () => {
    const product = testProducts.hoodie;
    const quantity = 3;

    await addProductAndOpenCart(product);
    await CartPage.updateQuantityByText(product.title, quantity);
    await CartPage.expectQuantityByText(product.title, quantity);
    await CartPage.expectProductLineTotal(product, quantity);
    await CartPage.expectSummaryTotal(
      product.unitPrice * quantity,
      product.currencyCode,
    );
  });

  it('removes a product from the cart', async () => {
    const product = testProducts.hoodie;

    await addProductAndOpenCart(product);
    await CartPage.deleteItemByText(product.title);
    await CartPage.expectEmpty();
  });

  it('opens checkout from the cart', async () => {
    const product = testProducts.hoodie;

    await addProductAndOpenCheckout(product);
    await CheckoutPage.waitForLoaded();
  });

  it('continues from checkout address to delivery', async () => {
    const product = testProducts.hoodie;

    await addProductAndOpenCheckout(product);
    await continueToDelivery();
  });

  it('continues from delivery to payment', async () => {
    await addProductAndOpenCheckout();
    await continueToPayment();
  });

  it('continues from payment to review', async () => {
    await addProductAndOpenCheckout();
    await continueToPayment();
    await CheckoutPage.selectPaymentMethodByText(
      checkoutData.paymentMethods.manual,
    );
    await CheckoutPage.expectPaymentMethodDetailsVisible();
    await CheckoutPage.continueToReview();
    await CheckoutPage.expectReviewStepLoaded();
    await CheckoutPage.expectReviewShippingMethod(
      checkoutData.shippingMethods.standard,
    );
    await CheckoutPage.expectReviewPaymentMethod(
      checkoutData.paymentMethods.manual,
    );
  });
});
