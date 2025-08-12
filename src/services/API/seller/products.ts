import { CookieValueTypes } from 'cookies-next';
import { SellerProduct } from '@/types/products';
import { SELLER } from '@/constants/api';
import { requestAPI } from '@/lib/request';

type GetSellerProductsResponse = SellerProduct[];
type GetSellerProductResponse = SellerProduct;
export interface GetSellerProductsStatsResponse {
  allProducts: number;
  publishedProducts: number;
  unpublishedProducts: number;
}

export const getSellerProducts = async (token?: CookieValueTypes) => {
  const response = await requestAPI
    .get(SELLER.PRODUCTS.LIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetSellerProductsResponse>();

  return response;
};

export const getSellerProductsStats = async (token?: CookieValueTypes) => {
  const response = await requestAPI
    .get(SELLER.PRODUCTS.ALL_STATS, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetSellerProductsStatsResponse>();

  return response;
};

export const getSellerProduct = async (
  id: number,
  token?: CookieValueTypes,
) => {
  const response = await requestAPI
    .get(SELLER.PRODUCTS.ONE(id), {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetSellerProductResponse>();

  return response;
};
