import dayjs from 'dayjs';
import type { CartDeliveryTime } from '@/types/cart';

export const getProductDeliveryText = (
  deliveryTime: CartDeliveryTime | null,
): {
  text: string;
  canDeliver: boolean;
} => {
  if (deliveryTime?.deleted) {
    return {
      text: 'This product is no longer available for delivery.',
      canDeliver: false,
    };
  }

  if (deliveryTime?.outOfStock) {
    return {
      text: 'This product is out of stock.',
      canDeliver: false,
    };
  }

  if (deliveryTime?.canDeliver === false) {
    return {
      text: "This product can't be delivered to your location.",
      canDeliver: false,
    };
  }

  if (deliveryTime?.canDeliver === true) {
    let text = `${
      deliveryTime.minDays !== undefined
        ? dayjs().add(deliveryTime.minDays, 'day').format('MMMM D')
        : ''
    }`;
    if (
      deliveryTime.minDays !== undefined &&
      deliveryTime.maxDays !== undefined
    ) {
      text += ' - ';
    }
    text += `${
      deliveryTime.maxDays !== undefined
        ? dayjs().add(deliveryTime.maxDays, 'day').format('MMMM D')
        : ''
    }`;
    return {
      text,
      canDeliver: true,
    };
  }

  return {
    text: '',
    canDeliver: false,
  };
};
