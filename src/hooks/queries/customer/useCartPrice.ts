import { Cart } from '@/types/cart';
import useSWR from 'swr';
import { getUserPreferencies } from '@/lib/cookies';
import { useMemo } from 'react';
import { getCartPrice } from '@/services/API/cart';
import { CUSTOMER } from '@/constants/api';

export const useCartPrice = (
  cart: Cart | null,
  params: {
    country?: string;
    currency?: string;
    promoCode?: string;
  },
) => {
  const userCountry = useMemo<string | undefined>(
    () => params?.country ?? getUserPreferencies()?.country_code,
    [params?.country],
  );

  const { data, isLoading, mutate } = useSWR(
    cart ? [CUSTOMER.CART.PRICE, cart, userCountry, params.promoCode] : null,
    async () =>
      cart &&
      getCartPrice({
        products: cart.map((c) => ({
          id: c.product_id,
          quantity: c.quantity,
          variantId: c.variant_id,
        })),
        country: userCountry,
        currency: params?.currency,
        promotionalCode: params?.promoCode,
      }),
    {
      revalidateOnFocus: false,
      revalidateOnReconnect: false,
    },
  );

  return {
    data,
    isLoading,
    mutate,
  };
};
