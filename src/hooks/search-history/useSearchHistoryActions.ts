import {
  StorageKeys,
  getStorageItem,
  setStorageItem,
} from '@/lib/localStorage';
import {
  addToSearchHistory,
  updateSearchHistory,
} from '@/services/API/search-history';
import { Product } from '@/types/products';
import { useCallback } from 'react';
import { useSWRConfig } from 'swr';
import useProfile from '@/hooks/queries/useProfile';
import {
  getUseSearchHistoryKey,
  useSearchHistory,
} from '@/hooks/queries/useSearchHistory';

export const useSearchHistoryActions = () => {
  const { mutate } = useSWRConfig();

  const { profile } = useProfile();

  const add = useCallback(
    async (keyword: string, products: Product[]) => {
      const term = keyword?.trim();
      if (!term || products?.length === undefined) return;

      if (profile) {
        await addToSearchHistory({
          keyword: term,
          resultsCount: products?.length,
        });
      } else {
        const oldItems = getStorageItem(StorageKeys.SEARCH_HISTORY) || [];
        const isExist = oldItems.find((i) => i.keyword === term);

        if (!isExist) {
          setStorageItem(StorageKeys.SEARCH_HISTORY, [
            ...oldItems,
            {
              keyword: term,
              id: Math.random() * 100000,
              createdAt: new Date().toISOString(),
              resultsCount: products?.length,
              lastSearchAt: new Date().toISOString(),
              hidden: false,
            },
          ]);
        }
      }

      mutate(getUseSearchHistoryKey);
    },
    [profile, mutate],
  );

  const markAsHidden = useCallback(
    async (id: number) => {
      if (profile) {
        return mutate(
          getUseSearchHistoryKey,
          async () => {
            return await updateSearchHistory(id, {
              hidden: true,
            });
          },
          {
            rollbackOnError: true,
            populateCache: false,
            optimisticData: (
              data: ReturnType<typeof useSearchHistory>['history'],
            ) => {
              if (!data) return [];

              return data?.filter((item) => {
                return item.id !== id;
              });
            },
          },
        );
      } else {
        // we just delete the item from local storage
        const oldItems = getStorageItem(StorageKeys.SEARCH_HISTORY) || [];

        setStorageItem(
          StorageKeys.SEARCH_HISTORY,
          oldItems.filter((item) => item.id !== id),
        );

        return mutate(getUseSearchHistoryKey);
      }
    },
    [profile, mutate],
  );

  return { add, markAsHidden };
};
