import { CookieValueTypes } from 'cookies-next';
import { axiosAPI } from '@/lib/axios';
import { AllCustomers } from '@/types/allCustomers';
import { SELLER } from '@/constants/api';

type GetCustomersResponse = AllCustomers[];
export interface GetCustomersStatsResponse {
  customers: number;
  orders: number;
  revenue: {
    amount: number;
    currency: string;
  };
}

export const getCustomers = async (token?: CookieValueTypes) => {
  const response = await axiosAPI.get<GetCustomersResponse>(
    SELLER.CUSTOMERS.LIST,
    {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    },
  );
  return response.data;
};

export const getCustomersStats = async (token?: CookieValueTypes) => {
  const response = await axiosAPI.get<GetCustomersStatsResponse>(
    SELLER.CUSTOMERS.ALL_STATS,
    {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    },
  );
  return response.data;
};
