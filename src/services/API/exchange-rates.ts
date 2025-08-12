import { EXCHANGE_RATES } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import type { Rates } from '@/types/exchange-rate';

export const getExchangeRates = async (currency: string) => {
  const res = await requestAPI.get(EXCHANGE_RATES.RATES(currency)).json<{
    id: number;
    base: string;
    rates: Rates;
  }>();

  return res;
};
