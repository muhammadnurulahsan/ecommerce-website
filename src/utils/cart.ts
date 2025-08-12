import { StorageKeys, getStorageItem } from '@/lib/localStorage';
import { CartItem } from '@/types/cart';

export const getCartFromStorage = () => {
  const cart = getStorageItem(StorageKeys.CART);

  if (cart) {
    return cart.filter((c) => !!c.variant_id); // we make sure to hide the cart items that don't have a variant_id
  }

  return cart;
};

export const getProductHasAnyVariantInCart = (
  cartObject: Record<number, Record<number, CartItem>>,
  productId: number,
) => {
  return Object.keys(cartObject?.[productId] || {}).length > 0;
};
export const getProductSelectedVariantInCart = (
  cartObject: Record<number, Record<number, CartItem>>,
  {
    productId,
    variantId,
  }: {
    productId: number;
    variantId: number;
  },
): CartItem | undefined => {
  return cartObject?.[productId]?.[variantId];
};
