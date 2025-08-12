import type { Product, ProductFilters, ProductReview } from '@/types/products';
import { axiosAPI } from '@/lib/axios';
import { PRODUCTS } from '@/constants/api';
import { PaginatedResponse } from '@/types/pagination';
import { requestAPI } from '@/lib/request';
import queryString from 'query-string';

type GetProductResponse = Product;

export type GetProductsResponse = PaginatedResponse<{
  filters: ProductFilters;
  results: {
    _source: Product;
  }[];
}>;

export interface GetProductRatingResponse {
  data: {
    rating_1: number;
    rating_2: number;
    rating_3: number;
    rating_4: number;
    rating_5: number;
    average: number;
  };
}

export interface GetProductsParams {
  q?: string;
  ids?: number[] | string[] | string | number;
  sort_by?:
    | 'price_desc'
    | 'price_asc'
    | 'date_asc'
    | 'date_desc'
    | 'name_asc'
    | 'name_desc'
    | 'rating_asc'
    | 'rating_desc'
    | 'reviews_asc'
    | 'reviews_desc'
    | 'best_seller';
  category?: string | string[];
  brand?: string | string[];
  limit?: number;
  offset?: number;
  price?: {
    lte?: number;
    gte?: number;
  };
  free_shipping?: boolean;
  with_discount?: boolean;
  store?: string;
  withAggs: boolean;
  currency: string | undefined;
  shipping_country: string | undefined;
}

export type GetProductReviewsResponse = PaginatedResponse<ProductReview[]>;

type GetProductsPathsResponse = {
  id: number;
  slug: string;
}[];

interface GetSimilarProductsResponse {
  data: {
    _source: Product;
  }[];
}

export interface CreateProductData {
  name: string;
  description: string;
  categoryId: number;
  shippingProfileId?: number;
  returnPolicyId: number;
  brand?: string;
  shippingProfile?: {
    minProcessingDays: number;
    maxProcessingDays: number;
    countryId: number;
    areas: {
      carrier: string;
      price: number;
      minDays: number;
      maxDays: number;
      everyWhere: boolean;
      countryIds?: number[];
    }[];
  };
  sku?: string;
  stock?: number;
  barCode?: string;
  tags?: string[];
  discount?: number;
  price: number;
  published: boolean;
  images: File[];
  variants:
    | {
        id: number | undefined;
        values: string[];
        sku: string | undefined;
        barCode: string | undefined;
        price: number;
        stock: number;
      }[]
    | undefined;

  options:
    | {
        id: number | undefined;
        name: string;
        values: string[];
      }[]
    | undefined;
}

export type UpdateProductData = Partial<
  CreateProductData & { deleteImages: number[] }
>;

export const getSimilarProducts = async (productId: number) => {
  const data = await requestAPI
    .get(PRODUCTS.SIMILARS(productId))
    .json<GetSimilarProductsResponse>();

  return data;
};

export const getProducts = async (params?: GetProductsParams) => {
  const myParams:
    | (GetProductsParams & {
        ['price[lte]']?: number;
        ['price[gte]']?: number;
      })
    | undefined = Object.assign({}, params);

  if (myParams?.price?.lte || myParams?.price?.gte) {
    myParams['price[lte]'] = myParams.price.lte;
    myParams['price[gte]'] = myParams.price.gte;
  }

  if (myParams?.price) {
    delete myParams.price;
  }

  const searchParams = myParams ? queryString.stringify(myParams) : undefined;

  const data = await requestAPI
    .get(PRODUCTS.LIST, {
      searchParams,
    })
    .json<GetProductsResponse>();

  return data;
};

export const getProduct = async (id: number) => {
  const data = await requestAPI
    .get(PRODUCTS.ONE(id))
    .json<GetProductResponse>();

  return data;
};

export const getProductRating = async (id: number) => {
  const data = await requestAPI
    .get(PRODUCTS.RATING(id))
    .json<GetProductRatingResponse>();

  return data;
};

export const getProductReviews = async (url: string) => {
  const data = await requestAPI.get(url).json<GetProductReviewsResponse>();

  return data;
};

export const createProductReview = async (
  id: number,
  review: {
    comment: string;
    rating: number;
    images?: FileList | null;
    orderItemId: number;
  },
) => {
  const { data } = await axiosAPI.postForm(PRODUCTS.REVIEWS.CREATE(id), review);

  return data;
};

export const getProductsPaths = async () => {
  const data = await requestAPI
    .get(PRODUCTS.PATHS)
    .json<GetProductsPathsResponse>();

  return data;
};

export const createProduct = async (data: CreateProductData) => {
  const res = await axiosAPI.postForm(PRODUCTS.CREATE, data);

  return res.data;
};

export const updateProduct = async (id: number, data: UpdateProductData) => {
  if (data.variants?.length === 0) {
    data.variants = JSON.stringify([]) as unknown as (typeof data)['variants'];
  }
  const res = await axiosAPI.putForm(PRODUCTS.UPDATE(id), data);

  return res.data;
};

export const deleteProduct = async (id: number) => {
  const res = await requestAPI
    .delete(PRODUCTS.DELETE(id))
    .json<{ message: string }>();
  return res;
};
