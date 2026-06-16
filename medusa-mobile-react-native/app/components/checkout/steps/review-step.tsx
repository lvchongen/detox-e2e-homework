import React from 'react';
import { View } from 'react-native';
import Text from '@components/common/text';
import { HttpTypes } from '@medusajs/types';
import { useLocalization } from '@fluent/react';
import CartContent from '@components/cart/cart-content';
import { PAYMENT_PROVIDER_DETAILS_MAP } from '../../../types/checkout';

type ReviewStepProps = {
  cart: HttpTypes.StoreCart;
  selectedPaymentProviderId?: string;
};

const ReviewStep = ({ cart, selectedPaymentProviderId }: ReviewStepProps) => {
  const { l10n } = useLocalization();
  const selectedShippingMethod = cart.shipping_methods?.at(-1);

  const selectedPaymentMethodId =
    selectedPaymentProviderId ||
    cart.payment_collection?.payment_sessions?.find(
      paymentSession => paymentSession.status === 'pending',
    )?.provider_id ||
    '';

  return (
    <View testID="checkout.review-step" collapsable={false}>
      <CartContent cart={cart} mode="checkout" />
      <View className="mt-6 gap-4">
        <View
          testID="checkout.review-shipping-method"
          className="p-4 bg-background-secondary rounded-lg"
        >
          <Text className="font-content-bold mb-2 text-content">
            {l10n.getString('shipping-method')}
          </Text>
          <Text testID="checkout.review-shipping-method-value" className="text-content">
            {selectedShippingMethod?.name ||
              selectedShippingMethod?.id ||
              l10n.getString('no-shipping-method-selected')}
          </Text>
        </View>

        <View
          testID="checkout.review-payment-method"
          className="p-4 bg-background-secondary rounded-lg"
        >
          <Text className="font-content-bold mb-2 text-content">
            {l10n.getString('payment-method')}
          </Text>
          <Text testID="checkout.review-payment-method-value" className="text-content">
            {selectedPaymentMethodId
              ? PAYMENT_PROVIDER_DETAILS_MAP[selectedPaymentMethodId]?.name ||
                selectedPaymentMethodId
              : l10n.getString('no-payment-method-selected')}
          </Text>
        </View>
      </View>
    </View>
  );
};

export default ReviewStep;
