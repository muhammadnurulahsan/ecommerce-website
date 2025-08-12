import { GetProductsParams } from '@/services/API/products';
import { isQueryParamsEmpty } from '@/utils/is-query-empty';

export const isGetSelectedProductsDisabled = (ids: number[] | undefined) =>
  !ids || ids.length === 0;

export const isGetProductsDisabled = (params: GetProductsParams | undefined) =>
  isQueryParamsEmpty(params);
