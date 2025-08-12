import { CUSTOMER, PROMO_CODES } from '@/constants/api';
import type { Cart, CartDeliveryTime, CartItem } from '@/types/cart';
import { CookieValueTypes } from 'cookies-next';
import { Coupon } from '@/types/coupon';
import { requestAPI } from '@/lib/request';

type CartResponse = Cart;

interface AddToCartResponse {
  message: string;
  statusCode: number;
  data: CartItem;
}

type UpdateCartItemResponse = AddToCartResponse;

interface RemoveFromCartResponse {
  message: string;
  statusCode: number;
}

interface GetCartPricePrices {
  subtotal: number;
  shipping: number;
  total: number;
  tax: number;
  discounted: number;
  promoCodeDiscounted: number;
}

interface GetCartPriceResponse {
  items: {
    id: number;
    prices: GetCartPricePrices;
  }[];
  prices: GetCartPricePrices;
}

type GetCartDeliveryTimeResponse = CartDeliveryTime[];

export const getCart = async ({
  token,
  selected = false,
}: {
  token?: CookieValueTypes;
  selected?: boolean;
}) => {
  const response = await requestAPI
    .get(CUSTOMER.CART.LIST, {
      searchParams: {
        selected,
      },
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<CartResponse>();

  return response;
};

export const addToCart = async (
  { productId, variantId }: { productId: number; variantId: number },
  quantity = 1,
) => {
  const response = await requestAPI
    .post(CUSTOMER.CART.ADD(productId, variantId), {
      json: { quantity },
    })
    .json<AddToCartResponse>();

  return response.data;
};

export const removeFromCart = async ({
  productId,
  variantId,
}: {
  productId: number;
  variantId: number;
}) => {
  const response = await requestAPI
    .delete(CUSTOMER.CART.REMOVE(productId, variantId))
    .json<RemoveFromCartResponse>();

  return response;
};

export const updateCartItem = async (
  { productId, variantId }: { productId: number; variantId: number },
  data: { quantity?: number; selected?: boolean },
) => {
  const response = await requestAPI
    .put(CUSTOMER.CART.UPDATE(productId, variantId), {
      json: {
        quantity: data.quantity,
        selected: data.selected,
      },
    })
    .json<UpdateCartItemResponse>();

  return response;
};

export const getCartPrice = async (data: {
  products: { id: number; quantity: number; variantId: number }[];
  country?: string;
  currency?: string;
  promotionalCode?: string;
}) => {
  const res = await requestAPI
    .post(CUSTOMER.CART.PRICE, { json: data })
    .json<GetCartPriceResponse>();

  return res;
};

export const getCartDeliveryTime = async (data: {
  products: {
    productId: number;
    variantId: number;
  }[];
  country?: string;
}) => {
  const res = await requestAPI
    .post(CUSTOMER.CART.DELIVERY_TIME, {
      json: data,
    })
    .json<GetCartDeliveryTimeResponse>();

  return res;
};

export const validatePromotionalCode = async (
  cartArray: { productId: number; quantity: number; selected: boolean }[],
  promotionalCode: string,
) => {
  const res = await requestAPI
    .post(PROMO_CODES.VALIDATE, {
      json: {
        code: promotionalCode,
        cartItems: cartArray
          ? cartArray
              .filter((it) => it.selected)
              .map((it) => ({
                productId: it.productId,
                quantity: it.quantity,
              }))
          : [],
      },
    })
    .json<{ data: Coupon; message: string }>();

  return res.data;
};
