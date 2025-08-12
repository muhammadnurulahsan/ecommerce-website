export interface ReturnPolicy {
  id: number;
  unableAfterDays: number | null;
  acceptReturns: boolean;
  productsCount?: number;
  productIds: number[];
}
