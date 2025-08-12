import { getStorageItem, StorageKeys } from '@/lib/localStorage';
import useSWR from 'swr';
import useProfile from '../queries/useProfile';
import { ViewedProduct } from '@/types/viewedProducts';
import { requestAPI } from '@/lib/request';

export const useViewedProducts = () => {
  const { profile, isLoading: isLoadingProfile } = useProfile();
  const active = !isLoadingProfile;

  const { data: viewedProducts, error } = useSWR(
    active ? '/viewed-products' : null,
    async () => {
      if (profile) {
        const res = await requestAPI
          .get('/viewed-products')
          .json<ViewedProduct[]>();
        return res;
      } else {
        return getStorageItem(StorageKeys.VIEWED_PRODUCTS);
      }
    },
  );

  return {
    viewedProducts,
    error,
    isLoading: !error && viewedProducts === undefined,
  };
};
