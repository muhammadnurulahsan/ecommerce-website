import { CookieValueTypes } from 'cookies-next';
import { AUTH, CUSTOMER } from '@/constants/api';
import { ProfileData, EditProfileData, UserSettingsData } from '@/types/user';
import { cache } from 'react';
import { requestAPI } from '@/lib/request';

interface EditProfileResponse {
  data: EditProfileData;
  message: string;
}

type UserSettingsResponse = UserSettingsData;

export const getProfile = cache(async (token?: CookieValueTypes) => {
  const response = await requestAPI
    .get(AUTH.PROFILE, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<ProfileData>();
  return response;
});

export const editProfile = async (data: Partial<EditProfileData>) => {
  const formData = new FormData();

  for (const [key, value] of Object.entries(data)) {
    if (value === null) continue;
    formData.append(key, value);
  }

  const response: EditProfileResponse = await requestAPI
    .post(CUSTOMER.SETTINGS, {
      body: formData,
    })
    .json<EditProfileResponse>();

  return response;
};

export const getUserSettings = async (token?: CookieValueTypes) => {
  const response: UserSettingsResponse = await requestAPI
    .get(CUSTOMER.SETTINGS, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<UserSettingsResponse>();
  return response;
};
