export function unset<T extends object>(obj: T, path: string) {
  const pathArray = Array.isArray(path) ? path : path.match(/([^[.\]])+/g);

  pathArray?.reduce((acc, key, i) => {
    if (i === pathArray.length - 1) delete acc[key];
    return acc[key];
  }, obj);
}
