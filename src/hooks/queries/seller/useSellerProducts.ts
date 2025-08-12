import { SELLER } from '@/constants/api';
import { getSellerProducts } from '@/services/API/seller/products';
import useSWR from 'swr';

export const useSellerProducts = (ops?: { active: boolean }) => {
  const { data, error, mutate } = useSWR(
    ops?.active === false ? null : SELLER.PRODUCTS.LIST,
    async () => getSellerProducts(),
  );

  return {
    products: data,
    isLoading: !error && data === undefined,
    isError: error,
    mutate,
  };
};
