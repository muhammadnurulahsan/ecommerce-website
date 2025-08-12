import { Image } from './image';

export interface Category {
  id: number;
  name: string;
  slug: string;
  image?: Image;
  parent?: Category;
  children?: TreeCategory[];
  parentId?: number;
  isProductType?: boolean;
  inNavOrder?: number;
}

export type TreeCategory = Category & {
  children: TreeCategory[];
};
