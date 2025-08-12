import axios, { AxiosHeaders } from 'axios';
import { useAuthStore } from '@/hooks/stores/useAuthStore';

// Error handlers
// Instances
const axiosAPI = axios.create({
  baseURL: process.env.NEXT_PUBLIC_API_URL,
  formSerializer: {
    indexes: null, // INFO: This avoids axios transforming file upload names from images to images[] when using postForm or updateForm
  },
});

axiosAPI.interceptors.request.use(
  (config) => {
    const state = useAuthStore.getState();
    const accessToken = state.token;

    if (accessToken && config.headers) {
      // https://github.com/axios/axios/issues/5416
      (config.headers as AxiosHeaders).set(
        'Authorization',
        `Bearer ${accessToken}`,
      );
    }

    return config;
  },
  (error) => {
    if (error?.response?.status === 401) {
      const state = useAuthStore.getState();

      state.logout();
    }
  },
);

export { axiosAPI };
