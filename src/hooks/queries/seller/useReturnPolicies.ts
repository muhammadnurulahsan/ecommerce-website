import { RETURN_POLICIES } from '@/constants/api';
import { getReturnPolicies } from '@/services/API/seller/return-policies';
import useSWR from 'swr';

export const useReturnPolicies = (ops?: { active: boolean }) => {
  const { data, error, mutate } = useSWR(
    ops?.active === false ? null : RETURN_POLICIES.LIST,
    async () => getReturnPolicies(),
  );

  return {
    returnPolicies: data,
    isLoading: !error && data === undefined,
    isError: error,
    mutate,
  };
};
