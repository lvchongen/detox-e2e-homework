import { testUsers } from './users';

export const checkoutData = {
  customer: {
    email: testUsers.existingCustomer.email,
  },
  shippingMethods: {
    standard: 'Standard Shipping',
  },
  shippingPrices: {
    standard: 10,
  },
  paymentMethods: {
    manual: 'Manual',
  },
};
