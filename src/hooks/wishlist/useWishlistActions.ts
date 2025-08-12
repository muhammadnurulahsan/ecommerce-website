import {
  addWishlist as addWishlistAPI,
  removeWishlist as removeWishlistAPI,
} from '@/services/API/wishlist';
import { CUSTOMER } from '@/constants/api';
import { useSWRConfig } from 'swr';
import type { Wishlist, WishlistItem } from '@/types/wishlist';
import type { Product } from '@/types/products';
import useAuthModalStore from '../stores/useAuthModalStore';
import { USER_ROLES } from '@/constants/auth';
import { useAuthStore } from '../stores/useAuthStore';

export const useWishlistActions = () => {
  const { mutate } = useSWRConfig();
  const open = useAuthModalStore((state) => state.open);

  const profile = useAuthStore((state) => state.profile);

  const checkIsCustomer = (): boolean => {
    const userProfile = profile;

    if (!userProfile) {
      open('login');
      return false;
    }

    if (userProfile?.role !== USER_ROLES.USER) {
      return false;
    }

    return true;
  };

  const addWishlist = async (product: Product) => {
    if (!checkIsCustomer()) return;
    if (!profile) return;

    mutate(CUSTOMER.WISHLIST, addWishlistAPI(product.id), {
      rollbackOnError: true,
      populateCache: false,
      optimisticData: (current: Wishlist | undefined) => {
        if (!current) return [];

        return [
          ...current,
          {
            product_id: product.id,
            product,
            user_id: profile?.id,
            id: Math.random() * 1000,
          } satisfies WishlistItem,
        ];
      },
    });
  };

  const removeWishlist = async (product: Product) => {
    if (!checkIsCustomer()) return;

    mutate(CUSTOMER.WISHLIST, removeWishlistAPI(product.id), {
      rollbackOnError: true,
      populateCache: false,
      optimisticData: (current: Wishlist | undefined) => {
        if (!current) return [];
        return current.filter((item) => item.product_id !== product.id);
      },
    });
  };

  return {
    addWishlist,
    removeWishlist,
  };
};
