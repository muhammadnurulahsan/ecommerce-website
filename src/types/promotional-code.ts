import { Product } from './products';

export interface PromotionalCode {
  id: number;
  name: string;
  code: string;
  discount: number;
  createdAt?: string;
  updatedAt?: string;
  type: 'PERCENTAGE' | 'FIXED';
  active: boolean;
  products?: Product[];
  productIds?: number[];
  valid_from: Date;
  valid_until: Date | null;
}
