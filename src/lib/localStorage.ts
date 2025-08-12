import { Cart } from '@/types/cart';
import { SearchHistory } from '@/types/searchHistory';
import { ViewedProduct } from '@/types/viewedProducts';

export enum StorageKeys {
  CART = 'cart',
  VIEWED_PRODUCTS = 'viewedProducts',
  SEARCH_HISTORY = 'searchHistory',
  COUPON = 'coupon',
}

interface StorageValues {
  [StorageKeys.CART]: Cart;
  [StorageKeys.VIEWED_PRODUCTS]: ViewedProduct[];
  [StorageKeys.SEARCH_HISTORY]: SearchHistory[];
  [StorageKeys.COUPON]: { code: string };
}

export const getStorageItem = <T extends StorageKeys>(
  key: T,
  storage: Storage = localStorage,
): StorageValues[T] | null => {
  const item = storage.getItem(key);
  return item ? JSON.parse(item) : null;
};

export const setStorageItem = <T extends StorageKeys>(
  key: T,
  value: StorageValues[T],
  storage: Storage = localStorage,
): void => {
  storage.setItem(key, JSON.stringify(value));
};

export const removeStorageItem = <T extends StorageKeys>(
  key: T,
  storage: Storage = localStorage,
): void => {
  storage.removeItem(key);
};

// indivual storage items
export const getPromotionalCodeFromStorage = () => {
  const coupon = getStorageItem(StorageKeys.COUPON, sessionStorage);

  if (coupon) {
    return coupon.code;
  }

  return '';
};

export const removePromotionalCodeFromStorage = () => {
  return removeStorageItem(StorageKeys.COUPON, sessionStorage);
};
