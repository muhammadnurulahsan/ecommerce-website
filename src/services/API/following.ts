import { CUSTOMER } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import type { FollowedStore } from '@/types/stores';
import { CookieValueTypes } from 'cookies-next';

type GetFollowingStoresResponse = FollowedStore[];

export const getFollowingStores = async (token?: CookieValueTypes) => {
  const res = await requestAPI
    .get(CUSTOMER.FOLLOWING.LIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetFollowingStoresResponse>();
  return res;
};

export const createFollowStore = async (storeId: number) => {
  const response = await requestAPI
    .post(CUSTOMER.FOLLOWING.ADD(storeId))
    .json();

  return response;
};

export const deleteFollowStore = async (storeId: number) => {
  const response = await requestAPI
    .delete(CUSTOMER.FOLLOWING.DELETE(storeId))
    .json();
  return response;
};
