import { CUSTOMER, ORDER_ITEMS } from '@/constants/api';
import { axiosAPI } from '@/lib/axios';
import { OrderItemWithOrder } from '@/types/orders';
import { CookieValueTypes } from 'cookies-next';

export const getOrderItem = async (id: number, token: CookieValueTypes) => {
  const res = await axiosAPI.get<OrderItemWithOrder>(
    '/users/customers/order-items/' + id,
    {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    },
  );
  return res.data;
};

export const getCustomerOrderItemActions = async (orderItemId: number) => {
  const response = await axiosAPI.get<{
    canRefund: boolean;
    canReview: boolean;
    canCancel: boolean;
  }>(CUSTOMER.ORDER_ITEMS.ACTIONS(orderItemId));
  return response.data;
};

export const cancelOrderItem = async (
  orderItemId: number,
  data: { reason: string },
) => {
  const res = await axiosAPI.post<{ message: string }>(
    ORDER_ITEMS.CANCEL(orderItemId),
    data,
  );
  return res.data;
};
