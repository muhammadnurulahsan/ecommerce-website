import { getPromotionalCodeFromStorage } from '@/lib/localStorage';
import useSWR from 'swr';

const useAppliedPromoCode = () => {
  const { data, isLoading, mutate, error } = useSWR('promo-code', () => {
    return getPromotionalCodeFromStorage();
  });

  return {
    promoCode: data,
    isLoading,
    mutate,
    isError: error,
  };
};

export default useAppliedPromoCode;
