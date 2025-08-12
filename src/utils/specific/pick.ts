export function pick<T extends object>(object: T, keys: (keyof T | string)[]) {
  return keys.reduce((obj, key) => {
    if (object && Object.prototype.hasOwnProperty.call(object, key)) {
      obj[key as keyof T] = object[key as keyof T];
    }

    return obj;
  }, {} as T);
}
