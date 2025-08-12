import { requestAPI } from '@/lib/request';
import { ProductSearchSuggestion } from '@/types/products';
import useSWR from 'swr';

export const useProductSearchSuggestions = (search?: string) => {
  const { data, isLoading } = useSWR(
    search ? `/products/search-suggestions?q=${search}` : null,
    async (url) => {
      const res = await requestAPI.get(url).json<ProductSearchSuggestion[]>();
      return res;
    },
    {
      keepPreviousData: true,
      revalidateOnFocus: false,
      revalidateIfStale: false,
    },
  );

  return {
    suggestions: data,
    isLoading,
  };
};
