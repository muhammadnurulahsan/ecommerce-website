import {
  OrderFulfillmentStatus,
  OrderItemStatus,
  OrderPaymentStatus,
} from '@/types/orders';
import { Refund } from '@/types/refunds';
import { DataGridLabelProps } from '@/ui-kit/tables';

export const getDataGridLabelOrderItemStatusColor = (
  value: OrderItemStatus,
) => {
  let color: DataGridLabelProps['color'] = 'default';

  switch (value) {
    case OrderItemStatus.CANCELED:
      color = 'error';
      break;
    case OrderItemStatus.SHIPPED:
      color = 'success';
      break;
    case OrderItemStatus.DELIVERED:
      color = 'success';
      break;
    case OrderItemStatus.CREATED:
      color = 'default';
      break;
    case OrderItemStatus.REFUNDED:
      color = 'default';
      break;
    case OrderItemStatus.PENDING_REFUND:
      color = 'warning';
      break;
  }
  return color;
};

export const getDataGridLabelOrderFulfillmentStatusColor = (
  status: OrderFulfillmentStatus,
): DataGridLabelProps['color'] => {
  switch (status) {
    case OrderFulfillmentStatus.FULFILLED:
      return 'success';
    case OrderFulfillmentStatus.UNFULFILLED:
      return 'error';
    case OrderFulfillmentStatus.PARTIALLY_FULFILLED:
      return 'warning';
    default:
      return 'default';
  }
};

export const getDataGridLabelOrderPaymentStatusColor = (
  status: OrderPaymentStatus,
): DataGridLabelProps['color'] => {
  let color: DataGridLabelProps['color'] = 'default';

  switch (status) {
    case OrderPaymentStatus.PAID:
      color = 'success';
      break;
    case OrderPaymentStatus.UNPAID:
      color = 'error';
      break;
    case OrderPaymentStatus.REFUNDED:
      color = 'default';
      break;
    case OrderPaymentStatus.PARTIALLY_REFUNDED:
      color = 'warning';
      break;
  }
  return color;
};

export const getDataGridLabelRefundStatusColor = (
  status: Refund['status'],
): DataGridLabelProps['color'] => {
  switch (status) {
    case 'CANCELED':
      return 'error';
    case 'PENDING':
      return 'warning';
    case 'CONFIRMED':
      return 'success';
    default:
      return 'default';
  }
};
