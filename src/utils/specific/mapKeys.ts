export function mapKeys<T extends object>(
  object: T,
  cb: (value: string, key: string, obj: T) => string,
): T {
  const res = Object.entries(object).reduce(
    (acc, [key, value]) => ({
      ...acc,
      [cb(value, key, object)]: value,
    }),
    {} as T,
  );

  return res;
}
