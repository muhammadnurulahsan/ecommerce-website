import { CUSTOMER } from '@/constants/api';
import type { Wishlist, WishlistItemNoProduct } from '@/types/wishlist';
import { CookieValueTypes } from 'cookies-next';
import { requestAPI } from '@/lib/request';

type WishlistResponse = Wishlist;

interface AddToWishlistResponse {
  message: string;
  statusCode: number;
  data: WishlistItemNoProduct;
}

interface RemoveFromWishlistResponse {
  message: string;
  statusCode: number;
}

export const getWishlist = async (token?: CookieValueTypes) => {
  const response = await requestAPI
    .get(CUSTOMER.WISHLIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<WishlistResponse>();
  return response;
};

export const addWishlist = async (productId: number) => {
  const response = await requestAPI
    .post(`${CUSTOMER.WISHLIST}/${productId}`)
    .json<AddToWishlistResponse>();

  return response;
};

export const removeWishlist = async (productId: number) => {
  const response = await requestAPI
    .delete(`${CUSTOMER.WISHLIST}/${productId}`)
    .json<RemoveFromWishlistResponse>();

  return response;
};
