import { SEARCH_HISTORY } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { SearchHistory } from '@/types/searchHistory';

export const getSearchHistory = async (props?: { limit?: number }) => {
  const res = await requestAPI
    .get(
      SEARCH_HISTORY.LIST({
        limit: props?.limit,
      }),
    )
    .json<SearchHistory[]>();

  return res;
};

export const addToSearchHistory = async (data: {
  keyword: string;
  resultsCount: number;
}) => {
  const res = await requestAPI
    .post(SEARCH_HISTORY.CREATE, {
      json: data,
    })
    .json();
  return res;
};

export const updateSearchHistory = async (
  id: number,
  data: Partial<{
    hidden: boolean;
  }>,
) => {
  const res = await requestAPI
    .put(SEARCH_HISTORY.UPDATE(id), {
      json: data,
    })
    .json();
  return res;
};
