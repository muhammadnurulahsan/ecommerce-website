import { PROMOTIONS } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { Promotion } from '@/types/promotion';

type GetPromotionsResponse = Promotion[];
type GetPromotionResponse = Promotion;

export const getPromotions = async () => {
  const res = await requestAPI
    .get(PROMOTIONS.LIST)
    .json<GetPromotionsResponse>();

  return res;
};

export const getPromotion = async (id: number) => {
  const res = await requestAPI
    .get(PROMOTIONS.ONE(id))
    .json<GetPromotionResponse>();

  return res;
};
