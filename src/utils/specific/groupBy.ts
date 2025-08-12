export function groupBy<T>(list: T[], cb: (item: T) => string | number) {
  const valueProcessor = (x: T) => (typeof cb === 'function' ? cb(x) : x[cb]);

  return list.reduce(
    (rv, x) => {
      (rv[valueProcessor(x)] = rv[valueProcessor(x)] || []).push(x);
      return rv;
    },
    {} as Record<string | number, T[]>,
  );
}
