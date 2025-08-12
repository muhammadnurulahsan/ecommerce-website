import { useMemo } from 'react';
import { useProductSearchSuggestions } from './useProductSearchSuggestions';
import { useSearchHistory } from './useSearchHistory';
import useProducts from './useProducts';
import {
  useActualCurrency,
  useActualShippingCountry,
} from '../stores/useUserPreferencesStore';
import { Product } from '@/types/products';

export const useProductSuggestionsAutocomplete = (search?: string) => {
  const { history, mutate: mutateSearchHistory } = useSearchHistory({
    limit: 5,
  });
  const { suggestions } = useProductSearchSuggestions(search);
  const currency = useActualCurrency();
  const country = useActualShippingCountry();
  const { products } = useProducts(
    {
      limit: 5,
      q: search,
      withAggs: false,
      currency: currency || undefined,
      shipping_country: country || undefined,
    },
    {
      isDisabled: !search || search.length < 3,
    },
  );

  const autocompleteData = useMemo<
    Record<
      'suggestions' | 'recent',
      {
        id: string | number;
        keyword: string;
        highlight?: string;
      }[]
    > & {
      products: Product[];
    }
  >(() => {
    if (!search) {
      return {
        suggestions: [],
        products: [],
        recent:
          history?.map((i) => ({
            id: i?.id ?? i?.keyword,
            keyword: i.keyword,
            highlight: undefined,
          })) ?? [],
      };
    }

    return {
      recent: [],
      suggestions: suggestions
        ? suggestions
            ?.map((i) => ({
              id: i?.suggestion,
              keyword: i.suggestion,
              highlight: i.highlight,
            }))
            .slice(0, 3)
        : [],
      products: products?.results.results.map((p) => p._source) ?? [],
    };
  }, [history, search, suggestions, products]);

  return {
    data: autocompleteData,
    mutateSearchHistory,
  };
};
