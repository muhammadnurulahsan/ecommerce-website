import { Cart } from '@/types/cart';
import useSWR from 'swr';
import { getUserPreferencies } from '@/lib/cookies';
import { useMemo } from 'react';
import { getCartDeliveryTime } from '@/services/API/cart';
import { CUSTOMER } from '@/constants/api';

export const useCartDeliveryTime = (cart?: Cart | null, country?: string) => {
  const userCountry = useMemo<string | undefined>(
    () => country ?? getUserPreferencies()?.country_code,
    [country],
  );

  const { data, isLoading } = useSWR(
    cart ? [CUSTOMER.CART.DELIVERY_TIME, cart, userCountry] : null,
    async () =>
      cart &&
      getCartDeliveryTime({
        products: cart.map((c) => ({
          productId: c.product_id,
          variantId: c.variant_id,
        })),
        country: userCountry,
      }),
    {
      revalidateOnFocus: false,
      revaidateOnReconnect: false,
    },
  );

  return {
    data,
    isLoading,
  };
};
