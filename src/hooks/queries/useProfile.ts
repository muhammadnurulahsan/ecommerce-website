import useSWR from 'swr';
import { AUTH } from '@/constants/api';
import { getProfile } from '@/services/API/auth/profile';
import { ProfileData } from '@/types/user';

const useProfile = () => {
  const { data: profile, error } = useSWR<ProfileData | null>(
    AUTH.PROFILE,
    async () => getProfile(),
    {
      refreshInterval: 1000 * 60 * 5, // 5 minutes
      shouldRetryOnError: false,
      revalidateIfStale: false,
    },
  );

  return {
    profile,
    isLoggedIn: !!profile?.id,
    isLoading: profile === undefined && !error,
    isError: !!error,
  };
};

export const useSellerCurrency = () => {
  const { profile } = useProfile();
  return profile?.store?.currency || 'USD';
};

export default useProfile;
