import ky from 'ky';
import {
  SignUpCustomerFormData,
  SignUpVendorFormData,
  LoginFormData,
  LoginBodyData,
} from '@/types/auth';
import { USER_ROLES } from '@/constants/auth';
import { AUTH } from '@/constants/api';
import { getCartFromStorage } from '@/utils/cart';
import { requestAPI } from '@/lib/request';

interface SignUpResponseData {
  statusCode: number;
  message: string;
}

export interface LoginResponseData {
  statusCode: number;
  message: {
    accessToken: string;
  };
}

type SignUpCustomerResponse = SignUpResponseData;

type SignUpVendorResponse = SignUpResponseData;

type LogInResponse = LoginResponseData;

export const signUpCustomer = async (data: SignUpCustomerFormData) => {
  const response: SignUpCustomerResponse = await requestAPI
    .post(AUTH.REGISTER, {
      json: {
        ...data,
        role: USER_ROLES.USER,
      },
    })
    .json<SignUpCustomerResponse>();

  return response;
};

export const signUpVendor = async (data: SignUpVendorFormData) => {
  const response: SignUpVendorResponse = await requestAPI
    .post(AUTH.REGISTER, {
      json: {
        ...data,
        role: USER_ROLES.SELLER,
      },
    })
    .json<SignUpVendorResponse>();

  return response;
};

export const login = async (data: LoginFormData) => {
  const cart = getCartFromStorage();
  const body: LoginBodyData = {
    email: data.email,
    password: data.password,
    cart: cart?.map((item) => ({
      quantity: item.quantity,
      productId: item.product_id,
      variantId: item.variant_id,
    })),
  };

  const response: LogInResponse = await ky
    .post('/api/auth/login', {
      json: body,
    })
    .json<LogInResponse>();

  return response;
};
