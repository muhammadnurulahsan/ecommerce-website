'use client';
import useProfile from '@/hooks/queries/useProfile';
import { axiosAPI } from '@/lib/axios';
import {
  StorageKeys,
  getStorageItem,
  setStorageItem,
} from '@/lib/localStorage';
import { Product } from '@/types/products';
import { ViewedProduct } from '@/types/viewedProducts';
import { useParams } from 'next/navigation';
import { useCallback, useEffect } from 'react';
import { mutate } from 'swr';

const ViewedProductHandler = ({ product }: { product: Product }) => {
  const params = useParams();
  const { profile, isLoading: isLoadingProfile } = useProfile();

  const addProductToViewedProducts = useCallback(async () => {
    const productId = params.id;

    if (profile) {
      try {
        await axiosAPI.post('/viewed-products', {
          productId: Number(productId),
        });

        mutate('/viewed-products'); // Update the viewed products data
      } catch (_) {
        //
      }
    } else {
      const viewedProducts = getStorageItem(StorageKeys.VIEWED_PRODUCTS) || [];
      const updatedViewedProducts: ViewedProduct[] = [
        { product, id: product.id, createdAt: new Date().toISOString() },
        ...viewedProducts.filter((old) => old.product.id !== product.id),
      ];
      setStorageItem(StorageKeys.VIEWED_PRODUCTS, updatedViewedProducts);
    }
  }, [params.id, product, profile]);

  useEffect(() => {
    if (isLoadingProfile) return;
    addProductToViewedProducts();
  }, [addProductToViewedProducts, isLoadingProfile]);

  return null;
};

export default ViewedProductHandler;
