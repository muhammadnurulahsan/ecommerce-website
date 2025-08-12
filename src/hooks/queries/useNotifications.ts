import { GetNotificationsResponse } from '@/services/API/notifications';
import useSWRInfinite from 'swr/infinite';
import { getUseNotificationsKey } from './swr-keys';
import { requestAPI } from '@/lib/request';

export const useNotifications = () => {
  const { data, size, setSize, isLoading } = useSWRInfinite(
    getUseNotificationsKey,
    async (url) => {
      const res = await requestAPI
        .get(url as string)
        .json<GetNotificationsResponse>();
      return res;
    },
    {
      refreshInterval: 1000 * 60 * 5, // 5 minutes
    },
  );

  return {
    notifications: data,
    size,
    setSize,
    isLoading,
  };
};
