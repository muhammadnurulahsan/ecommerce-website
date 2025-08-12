import { SEARCH_HISTORY } from '@/constants/api';
import { getSearchHistory } from '@/services/API/search-history';
import useSWR from 'swr';
import { getStorageItem, StorageKeys } from '@/lib/localStorage';
import useProfile from './useProfile';
import { Arguments } from 'swr/_internal';

export const useSearchHistory = (props?: { limit?: number }) => {
  const { profile, isLoading: isLoadingProfile } = useProfile();

  // const active =
  //   !isLoadingProfile &&
  //   (profile === null || profile?.role === USER_ROLES.USER);
  const active = !isLoadingProfile;

  const { data, error, isLoading, mutate } = useSWR(
    active
      ? SEARCH_HISTORY.LIST({
          limit: props?.limit,
        })
      : null,
    () => {
      if (profile?.id) {
        return getSearchHistory(props);
      }

      let items = getStorageItem(StorageKeys.SEARCH_HISTORY);

      if (props?.limit) {
        if (!items) return [];
        items = items
          .sort(
            (a, b) =>
              new Date(b.lastSearchAt).getTime() -
              new Date(a.lastSearchAt).getTime(),
          )
          ?.slice(0, props.limit);
      }

      return items;
    },

    {
      revalidateOnFocus: false,
    },
  );

  return {
    history: data,
    isLoading,
    isError: error,
    mutate,
  };
};

export const getUseSearchHistoryKey = (key: Arguments) =>
  typeof key === 'string' &&
  key.startsWith(
    SEARCH_HISTORY.LIST({
      limit: undefined,
    }),
  );
