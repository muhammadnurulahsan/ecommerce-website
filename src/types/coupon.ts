export interface Coupon {
  id: number;
  code: string;
  description: string;
  type: 'PERCENTAGE' | 'FIXED';
  discount: number;
  valid_from: Date;
  valid_until: Date;
  active: boolean;
  maximum_usage: number;
  usages: number;
}
