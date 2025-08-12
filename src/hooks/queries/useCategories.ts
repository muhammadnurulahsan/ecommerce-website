'use client';
import { CATEGORIES } from '@/constants/api';
import { getCategories } from '@/services/API/categories';
import type { Category, TreeCategory } from '@/types/categories';
import { useMemo } from 'react';
import useSWRImmutable from 'swr/immutable';

export interface UseCategoriesReturnData {
  categories: Category[];
  treeCategories: TreeCategory[];
}

const useCategories = (ops?: { withImages?: boolean; inNav?: boolean }) => {
  const { data, error } = useSWRImmutable<UseCategoriesReturnData>(
    CATEGORIES.LIST(ops),
    async () => {
      const data = await getCategories(ops);
      return data;
    },
  );

  return {
    categories: data?.categories,
    treeCategories: data?.treeCategories,
    error,
    isLoading: !data && !error,
  };
};

export const useNavCategories = () => {
  const { categories, ...rest } = useCategories({
    inNav: true,
  });

  const sortedCategories = useMemo(
    () =>
      categories?.toSorted(
        (a, b) => (a?.inNavOrder ?? 0) - (b?.inNavOrder ?? 0),
      ),
    [categories],
  );

  return {
    categories: sortedCategories,
    ...rest,
  };
};

export default useCategories;
