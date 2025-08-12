import { cookies } from 'next/headers';
import {
  UserPreferenciesCookie,
  cookiesKeys,
  getCookieExpiration,
} from './cookies';

export const setAccessTokenCookie = (token: string) => {
  const cookieStore = cookies();

  cookieStore.set(cookiesKeys.TOKEN, token, {
    secure: true,
    httpOnly: true,
    expires: getCookieExpiration('TOKEN'),
  });
};

export const getAccessTokenCookie = () => {
  const cookieStore = cookies();
  return cookieStore.get(cookiesKeys.TOKEN)?.value;
};

export const removeAccessTokenCookie = () => {
  const cookieStore = cookies();
  cookieStore.delete(cookiesKeys.TOKEN);
};

export const getUserPreferencesCookie = () => {
  const store = cookies();
  const userPreferenciesCookie = store.get(cookiesKeys.USER_PREFERENCIES)
    ?.value;
  const userPreferencies = userPreferenciesCookie
    ? (JSON.parse(userPreferenciesCookie) as UserPreferenciesCookie)
    : null;
  return userPreferencies;
};
