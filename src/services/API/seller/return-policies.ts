import { RETURN_POLICIES } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { ReturnPolicy } from '@/types/return-policies';
import { CookieValueTypes } from 'cookies-next';

type GetReturnPoliciesResponse = ReturnPolicy[];
interface CreateReturnPolicyData {
  acceptReturns: boolean;
  unableAfterDays?: number;
}

type UpdateReturnPolicyData = Partial<
  CreateReturnPolicyData & {
    productIds: number[];
  }
>;

export const getReturnPolicies = async (token?: CookieValueTypes) => {
  const data = await requestAPI
    .get(RETURN_POLICIES.LIST, {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    })
    .json<GetReturnPoliciesResponse>();

  return data;
};

export const createReturnPolicy = async (body: CreateReturnPolicyData) => {
  const data = await requestAPI
    .post(RETURN_POLICIES.CREATE, {
      json: body,
    })
    .json<{ message: string }>();
  return data;
};

export const updateReturnPolicy = async (
  id: number,
  body: UpdateReturnPolicyData,
) => {
  const data = await requestAPI
    .put(RETURN_POLICIES.UPDATE(id), {
      json: body,
    })
    .json<{ message: string }>();
  return data;
};

export const deleteReturnPolicy = async (id: number) => {
  const data = await requestAPI
    .delete(RETURN_POLICIES.DELETE(id))
    .json<{ message: string }>();
  return data;
};
