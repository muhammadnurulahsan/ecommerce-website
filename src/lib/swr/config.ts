import { SWRConfiguration } from 'swr';
import { requestAPI } from '../request';

const swrConfiguration: SWRConfiguration = {
  fetcher: async <T>(url: string): Promise<T> => {
    const data = await requestAPI.get(url).json<T>();

    return data;
  },
};

export default swrConfiguration;
