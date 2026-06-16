import { device } from 'detox';
import { launchFreshApp } from '../helpers/app';
import { testUsers } from '../data/users';
import { testProducts } from '../data/products';
import { createCheckoutAddress } from '../data/addresses';
import { checkoutData } from '../data/checkout';
import { TabBar } from '../components/TabBar';
import { ProfilePage } from '../pages/ProfilePage';
import { LoginPage } from '../pages/LoginPage';
import { HomePage } from '../pages/HomePage';
import { ProductDetailPage } from '../pages/ProductDetailPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';
import { OrderDetailPage } from '../pages/OrderDetailPage';
import { TestProduct } from '../data/products';

describe('Order flow', () => {
  beforeEach(async () => {
    await launchFreshApp();
  });

  const login = async () => {
    const user = testUsers.existingCustomer;

    await HomePage.waitForLoaded();
    await TabBar.goToProfile();
    await ProfilePage.goToLogin();
    await LoginPage.login(user);
    await ProfilePage.waitForLoaded();
    await ProfilePage.expectEmail(user.email);
    await TabBar.goToHome();
    await HomePage.waitForLoaded();
  };

  const addProductToCart = async (product: TestProduct) => {
    await HomePage.openProduct(product);
    await ProductDetailPage.expectProduct(product);
    await ProductDetailPage.selectOptions(product);
    await ProductDetailPage.addToCart();
  };

  it(
    'completes a purchase from login to order detail',
    async () => {
      const hoodie = testProducts.hoodie;
      const cap = testProducts.cap;
      const toteBag = testProducts.toteBag;
      const address = createCheckoutAddress('Order');

      await login();

      await addProductToCart(hoodie);
      await ProductDetailPage.goBack();
      await HomePage.waitForLoaded();

      await addProductToCart(cap);
      await ProductDetailPage.goBack();
      await HomePage.waitForLoaded();

      await addProductToCart(toteBag);
      await ProductDetailPage.viewCart();
      await device.disableSynchronization();

      await CartPage.expectProduct(hoodie);
      await CartPage.expectProduct(cap);
      await CartPage.expectProduct(toteBag);

      await CartPage.updateQuantityByText(hoodie.title, 2);
      await CartPage.expectProductLineTotal(hoodie, 2);

      await CartPage.deleteItemByText(cap.title);
      await CartPage.expectItemVisibleByText(hoodie.title);
      await CartPage.expectItemVisibleByText(toteBag.title);

      const expectedSubtotal = hoodie.unitPrice * 2 + toteBag.unitPrice;
      await CartPage.expectSummaryTotal(expectedSubtotal, hoodie.currencyCode);

      await CartPage.goToCheckout();
      await CheckoutPage.waitForLoaded();
      await CheckoutPage.fillShippingAddressAndContinue(
        checkoutData.customer.email,
        address,
      );
      await CheckoutPage.expectDeliveryStepLoaded();

      await CheckoutPage.selectShippingMethodByText(
        checkoutData.shippingMethods.standard,
      );
      await CheckoutPage.continueToPayment();
      await CheckoutPage.expectPaymentStepLoaded();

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

      await CheckoutPage.placeOrder();
      await OrderDetailPage.waitForLoaded();
      await OrderDetailPage.expectItemVisible(hoodie);
      await OrderDetailPage.expectItemVisible(toteBag);
      await OrderDetailPage.expectItemNotPresent(cap);
      await OrderDetailPage.expectItemLineTotal(hoodie, 2);
      await OrderDetailPage.expectItemLineTotal(toteBag, 1);
      await OrderDetailPage.expectShippingAddress(address.address1);
      await OrderDetailPage.expectEmail(checkoutData.customer.email);
      await OrderDetailPage.expectShippingMethod(
        checkoutData.shippingMethods.standard,
      );
      await OrderDetailPage.expectSummarySubtotal(
        expectedSubtotal,
        hoodie.currencyCode,
      );
      await OrderDetailPage.expectSummaryTotal(
        expectedSubtotal + checkoutData.shippingPrices.standard,
        hoodie.currencyCode,
      );
    },
    360000,
  );
});
