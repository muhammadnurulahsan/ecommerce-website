import { flatten } from 'flat';

export const isQueryParamsEmpty = <T>(params: T): boolean =>
  // flatten is used for nested object
  // like in price.gte and price.lte
  Object.values(flatten(params || {}) || {}).some((value) => {
    if (Array.isArray(value) && value.length === 0) return false;
    return !!value;
  }) === false;
