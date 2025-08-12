import { SELLER } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { PromotionalCode } from '@/types/promotional-code';
import { CookieValueTypes } from 'cookies-next';

interface CreatePromoCodeData {
  name: string;
  code: string;
  discount: number;
  type: PromotionalCode['type'];
  valid_from: Date;
  valid_until: Date | null;
  productIds: number[];
}

type UpdatePromoCodeData = Partial<CreatePromoCodeData>;

export const getPromoCodes = async (token?: CookieValueTypes) => {
  const data = await requestAPI
    .get(SELLER.PROMO_CODES.LIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<PromotionalCode[]>();

  return data;
};

export const getPromoCode = async (id: number, token?: CookieValueTypes) => {
  const data = await requestAPI
    .get(SELLER.PROMO_CODES.ONE(id), {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<PromotionalCode>();

  return data;
};

export const createPromoCode = async (data: CreatePromoCodeData) => {
  const res = await requestAPI
    .post(SELLER.PROMO_CODES.CREATE, {
      json: data,
    })
    .json<{ message: string }>();

  return res;
};

export const updatePromoCode = async (
  id: number,
  data: UpdatePromoCodeData,
) => {
  const res = await requestAPI
    .patch(SELLER.PROMO_CODES.UPDATE(id), {
      json: data,
    })
    .json<{ message: string }>();

  return res;
};

export const deletePromoCode = async (id: number) => {
  const res = await requestAPI
    .delete(SELLER.PROMO_CODES.DELETE(id))
    .json<{ message: string }>();

  return res;
};
