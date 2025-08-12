import { SellerProduct } from '@/types/products';
import { ProfileData } from '@/types/user';
import { getCurrencySymbol } from '@/utils/currency';
import { useMemo } from 'react';

export const useCurrencySymbol = ({
  profile,
  product,
}: {
  profile: ProfileData | undefined;
  product: SellerProduct | undefined;
}) => {
  const currencySymbol = useMemo(() => {
    const currency = product?.currency || profile?.store?.currency;
    return currency ? getCurrencySymbol({ currency }) : undefined;
  }, [product?.currency, profile?.store?.currency]);
  return currencySymbol;
};
