'use client';
import { useSearchHistoryActions } from '@/hooks/search-history/useSearchHistoryActions';
import { Product } from '@/types/products';
import { useEffect } from 'react';

const SearchHistoryHandler = ({
  keyword,
  products,
}: {
  keyword: string | null;
  products: Product[];
}) => {
  const { add } = useSearchHistoryActions();

  useEffect(() => {
    keyword && add(keyword, products);
  }, [add, keyword, products]);

  return null;
};

export default SearchHistoryHandler;
