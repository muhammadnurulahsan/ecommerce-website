import { requestAPI } from '@/lib/request';

export const subscribeContactToMailList = async (email: string) => {
  const res = await requestAPI
    .post('/mail-subscription/subscribe', {
      json: {
        email,
      },
    })
    .json<{ message: string }>();
  return res;
};
