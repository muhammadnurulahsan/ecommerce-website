import { BRANDS } from '@/constants/api';
import { requestAPI } from '@/lib/request';
import { Brand } from '@/types/brand';
import { PaginatedResponse } from '@/types/pagination';

type GetBrandsResponse = PaginatedResponse<Brand[]>;

export interface GetBrandsParams {
  name?: string;
  ids?: number[];
  sort_by?: 'best_seller';
  limit?: number;
  offset?: number;
}

export const getBrands = async (params?: GetBrandsParams) => {
  const data = await requestAPI
    .get(BRANDS.LIST(params))
    .json<GetBrandsResponse>();
  return data;
};
