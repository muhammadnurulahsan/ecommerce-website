export type SearchParamNameKeys =
  | 'with_discount'
  | 'free_shipping'
  | 'category'
  | 'brand'
  | 'min_price'
  | 'max_price'
  | 'q'
  | 'ids';

export const searchParamNames: Record<
  SearchParamNameKeys,
  SearchParamNameKeys
> = {
  ids: 'ids',
  q: 'q',
  with_discount: 'with_discount',
  free_shipping: 'free_shipping',
  category: 'category',
  brand: 'brand',
  min_price: 'min_price',
  max_price: 'max_price',
};

export const sortByParamName = 'sort_by' as const;
