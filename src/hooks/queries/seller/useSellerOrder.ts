import { SELLER } from '@/constants/api';
import { getSellerOrder } from '@/services/API/orders';
import useSWRImmutable from 'swr/immutable';

export const useSellerOrder = (
  orderId: number,
  ops?: {
    active: boolean;
  },
) => {
  const { data, error } = useSWRImmutable(
    ops?.active === false ? null : SELLER.ORDERS.ONE(orderId),
    async () => getSellerOrder(orderId),
  );

  return {
    order: data,
    isError: error,
    isLoading: !error && data === undefined,
  };
};
