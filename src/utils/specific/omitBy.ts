// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function omitBy<T extends Record<string, any>>(
  obj: T,
  check: (value: T[keyof T], key: keyof T) => boolean,
) {
  obj = { ...obj };
  Object.entries(obj).forEach(
    ([key, value]) => check(value, key) && delete obj[key],
  );
  return obj;
}
