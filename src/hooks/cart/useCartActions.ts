import {
  addToCart as addToCartAPI,
  removeFromCart as removeFromCartAPI,
  updateCartItem,
} from '@/services/API/cart';
import { useSWRConfig } from 'swr';
import type { Cart, CartItem } from '@/types/cart';
import { setStorageItem, StorageKeys } from '@/lib/localStorage';
import { Product, ProductVariant } from '@/types/products';
import { USER_ROLES } from '@/constants/auth';
import { useRouter } from 'next/navigation';
import routes from '@/constants/routes';
import { getUseCartMutateKey } from '../queries/customer/useCart';
import { useAuthStore } from '../stores/useAuthStore';
import { getCartFromStorage } from '@/utils/cart';

export const useCartActions = () => {
  const { mutate } = useSWRConfig();
  const { push } = useRouter();

  const checkIsLogged = (): boolean => {
    return Boolean(useAuthStore.getState().isLoggedIn);
  };

  const checkIsCustomer = () => {
    const profile = useAuthStore.getState().profile;
    return profile?.role === USER_ROLES.USER;
  };

  const goToCart = () => {
    push(routes.CART.INDEX);
  };

  // if the user is logged, it will save the product in the sever, if no, then in localStorage
  const addToCart = async (
    product: Product,
    variant: ProductVariant | number,
    quantity = 1,
    {
      shouldGoToCart = true,
    }: {
      shouldGoToCart: boolean;
    },
  ) => {
    if (!checkIsLogged()) {
      if (typeof variant === 'number') {
        console.error('Variant is not an object');
        return;
      }
      const oldItems = getCartFromStorage() || [];
      setStorageItem(StorageKeys.CART, [
        ...oldItems,
        {
          product_id: product.id,
          quantity,
          product,
          id: Math.random(),
          selected: true,
          variant,
          variant_id: variant.id,
        },
      ]);

      mutate(getUseCartMutateKey);
      shouldGoToCart && goToCart();
      return;
    } else if (!checkIsCustomer()) {
      return;
    }

    await addToCartAPI(
      {
        productId: product.id,
        variantId: typeof variant === 'number' ? variant : variant.id,
      },
      quantity,
    );
    mutate(getUseCartMutateKey);
    shouldGoToCart && goToCart();
  };

  // if the user is logged, it will delete the product from the sever, if no, then from localStorage
  const removeFromCart = async ({
    productId,
    variantId,
  }: {
    productId: number;
    variantId: number;
  }) => {
    if (!checkIsLogged()) {
      const oldItems = getCartFromStorage() || [];
      const newItems = oldItems.filter(
        (item: CartItem) => item.product_id !== productId,
      );

      setStorageItem(StorageKeys.CART, newItems);

      mutate(getUseCartMutateKey);
      return;
    } else if (!checkIsCustomer()) {
      return;
    }

    mutate(getUseCartMutateKey, removeFromCartAPI({ productId, variantId }), {
      optimisticData: (current: Cart | undefined) => {
        if (!current) return [];

        return current?.filter((item) => item.product_id !== productId);
      },
      rollbackOnError: true,
      populateCache: false,
    });
  };

  // This only works for the local storage
  const removeManyCargFromLocalStorage = async (
    products: { productId: number; variantId: number }[],
  ) => {
    if (checkIsLogged()) {
      return;
    }

    const oldItems = getCartFromStorage() || [];
    const newItems = oldItems.filter(
      (item: CartItem) =>
        products.findIndex(
          (p) =>
            p.productId === item.product_id && p.variantId === item.variant_id,
        ) === -1,
    );

    setStorageItem(StorageKeys.CART, newItems);

    mutate(getUseCartMutateKey);
    return;
  };

  const updateItem = async (
    {
      productId,
      variantId,
    }: {
      productId: number;
      variantId: number;
    },
    data: {
      quantity?: number;
      selected?: boolean;
    },
  ) => {
    if (!checkIsLogged()) {
      const oldItems = getCartFromStorage() || [];
      const newItems = oldItems.map((item) => {
        if (item.product_id !== productId) {
          return item;
        }
        return {
          ...item,
          quantity: data.quantity ?? item.quantity,
        };
      });

      setStorageItem(StorageKeys.CART, newItems);

      mutate(getUseCartMutateKey);
      return;
    } else if (!checkIsCustomer()) {
      return;
    }

    mutate(
      getUseCartMutateKey,
      updateCartItem(
        { productId, variantId },
        {
          quantity: data.quantity,
          selected: data.selected,
        },
      ),
      {
        optimisticData: (current: Cart | undefined) => {
          if (!current) return [];

          return current?.map((item) => {
            if (item.product_id !== productId) {
              return item;
            }
            return {
              ...item,
              quantity: data.quantity ?? item.quantity,
              selected: data.selected ?? item.selected,
            };
          });
        },
        rollbackOnError: true,
        populateCache: false,
      },
    );
  };

  const updateItems = async (
    items: {
      id: number;
      productId: number;
      variantId: number;
      data: {
        quantity?: number;
        selected?: boolean;
      };
    }[],
  ) => {
    if (!checkIsLogged()) {
      const oldItems = getCartFromStorage() || [];
      const newItems = oldItems.map((item) => {
        const data = items.find((p) => p.id === item.id)?.data;
        if (!data) {
          return item;
        }

        return {
          ...item,
          quantity: data.quantity ?? item.quantity,
          selected: data.selected ?? item.selected,
        };
      });

      setStorageItem(StorageKeys.CART, newItems);

      mutate(getUseCartMutateKey);
      return;
    } else if (!checkIsCustomer()) {
      return;
    }

    mutate(
      getUseCartMutateKey,
      () =>
        Promise.all(
          items.map((i) =>
            updateCartItem(
              { productId: i.productId, variantId: i.variantId },
              i.data,
            ),
          ),
        ),
      {
        optimisticData: (current: Cart | undefined) => {
          if (!current) return [];
          return current?.map((item) => {
            const data = items.find(
              (p) =>
                p.productId === item.product_id &&
                p.variantId === item.variant_id,
            )?.data;
            if (!data) {
              return item;
            }
            const newData = {
              ...item,
              quantity: data.quantity ?? item.quantity,
              selected: data.selected ?? item.selected,
            };

            return newData;
          });
        },
        rollbackOnError: true,
        populateCache: false,
      },
    );
  };

  return {
    addToCart,
    removeFromCart,
    removeManyCargFromLocalStorage,
    updateItem,
    updateItems,
  };
};
