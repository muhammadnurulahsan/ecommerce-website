import useGlobalSnackbar from '@/hooks/stores/useGlobalSnackbar';
import { type AxiosError } from 'axios';
import { HTTPError } from 'ky';

export const handleRequestError = (error: unknown) => {
  let message = undefined;

  if ((error as AxiosError<{ message: string }>)?.response?.data?.message) {
    message = (error as AxiosError<{ message: string }>)?.response?.data
      ?.message;
  } else if (error instanceof HTTPError) {
    message = error.response.json().then((data) => data.message);
  } else if ((error as Record<string, string>)?.message) {
    message = (error as Record<string, string>)?.message;
  }

  if (message) {
    return useGlobalSnackbar.getState().open({
      message: Array.isArray(message) ? message.join(', ') : message,
      severity: 'error',
    });
  }

  console.error(error);
};
