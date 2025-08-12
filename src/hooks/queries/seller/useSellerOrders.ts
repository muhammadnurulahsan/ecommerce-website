import { SELLER } from '@/constants/api';
import { getSellerOrders } from '@/services/API/orders';
import useSWRImmutable from 'swr/immutable';

export const useSellerOrders = (
  query?: Parameters<typeof getSellerOrders>[1],
  ops?: {
    active: boolean;
  },
) => {
  const { data, error } = useSWRImmutable(
    ops?.active === false ? null : [SELLER.ORDERS.LIST, JSON.stringify(query)],
    async () => getSellerOrders(undefined, query),
  );

  return {
    orders: data,
    isError: error,
    isLoading: !error && data === undefined,
  };
};
