export function set<T extends object, K>(obj: T, path: string, value: K) {
  const pathArray = Array.isArray(path) ? path : path.match(/([^[.\]])+/g);

  pathArray?.reduce((acc, key, i) => {
    if (acc[key] === undefined) acc[key] = {};
    if (i === pathArray.length - 1) acc[key] = value;
    return acc[key];
  }, obj);
}
