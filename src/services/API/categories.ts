import { CATEGORIES } from '@/constants/api';
import { Category, TreeCategory } from '@/types/categories';
import { requestAPI } from '@/lib/request';

interface GetCategoriesResponse {
  categories: Category[];
  treeCategories: TreeCategory[];
}
type GetCategoriesByProductResponse = Category[];

interface GetCategoryResponse {
  category: Category;
  count: number;
}

export const getCategories = async (props?: {
  withImages?: boolean;
  inNav?: boolean;
}) => {
  const data = await requestAPI
    .get(CATEGORIES.LIST(props), {
      next: { revalidate: 300 },
    })
    .json<GetCategoriesResponse>();
  return data;
};

export const getCategory = async (id: number) => {
  const data = await requestAPI
    .get(CATEGORIES.ONE(id))
    .json<GetCategoryResponse>();
  return data;
};

export const getCategoriesByProduct = async (productId: number) => {
  const data = await requestAPI
    .get(CATEGORIES.FROM_PRODUCT(productId))
    .json<GetCategoriesByProductResponse>();
  return data;
};
