import { BRANDS } from '@/constants/api';
import { GetBrandsParams, getBrands } from '@/services/API/brands';
import useSWRImmutable from 'swr/immutable';

export const useBrands = (
  params?: GetBrandsParams,
  ops?: {
    active?: boolean;
  },
) => {
  const { data, error, isValidating, isLoading } = useSWRImmutable(
    ops?.active === false ? null : (BRANDS.LIST(params) satisfies string),
    async () => getBrands(params),
    {
      keepPreviousData: true, //  this fixes an issue when adding a brand in the editor, please don't remove
    },
  );

  return {
    brands: data,
    isLoading: !error && data === undefined,
    isError: error,
    isFetching: isLoading,
    isValidating,
  };
};
