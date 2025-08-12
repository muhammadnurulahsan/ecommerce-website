import { AxiosResponse } from 'axios';
import { CookieValueTypes } from 'cookies-next';
import { axiosAPI } from '@/lib/axios';
import { SellerOrder } from '@/types/sellerOrders';
import { Order, OrderInvoice, ClientOrder } from '@/types/orders';
import { ORDERS, SELLER } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import queryString from 'query-string';

interface OrdersResponse extends AxiosResponse {
  data: Order[];
}
interface SellerOrdersResponse extends AxiosResponse {
  data: SellerOrder[];
}
interface ClientOrdersResponse extends AxiosResponse {
  data: ClientOrder;
}

export interface GetSellerOrdersStatsResponse {
  allOrders: number;
  paidOrders: number;
  unpaidOrders: number;
}

export interface InvoiceResponse extends AxiosResponse {
  data: OrderInvoice;
}

interface FulfillOrderData {
  carrierName: string;
  trackNumber: string;
  orderItems: number[];
}

export const getOrders = async (token?: CookieValueTypes) => {
  const response: OrdersResponse = await axiosAPI.get(
    `/users/customers/orders`,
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

export const getSellerOrders = async (
  token?: CookieValueTypes,
  query?: {
    customerEmail?: string;
  },
) => {
  const url = queryString.stringifyUrl({
    url: SELLER.ORDERS.LIST satisfies string,
    query,
  });

  const response: SellerOrdersResponse = await axiosAPI.get(url, {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {},
  });
  return response.data;
};

export const getSellerOrder = async (id: number, token?: CookieValueTypes) => {
  const response: ClientOrdersResponse = await axiosAPI.get(
    SELLER.ORDERS.ONE(id),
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

export const getSellerOrdersStats = async (token?: CookieValueTypes) => {
  const response = await requestAPI
    .get(SELLER.ORDERS.ALL_STATS, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetSellerOrdersStatsResponse>();

  return response;
};

export const fulfillOrder = async (orderId: number, data: FulfillOrderData) => {
  const res = await axiosAPI.post<{ message: string }>(
    ORDERS.FULFILL(orderId),
    data,
  );

  return res.data;
};

export const getInvoiceData = async (id: number, token?: CookieValueTypes) => {
  const response: InvoiceResponse = await axiosAPI.get(ORDERS.INVOICE(id), {
    headers: token
      ? {
          Authorization: `Bearer ${token}`,
        }
      : {},
  });
  return response.data;
};
