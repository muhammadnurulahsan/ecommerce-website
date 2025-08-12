import type { Product, ProductShipsTo, ProductVariant } from '@/types/products';

export const isProductFreeShipping = (
  shippingCountry: string | null,
  item: Product,
): boolean => {
  if (!shippingCountry) return false;

  const found = getProductShipsTo(shippingCountry, item);

  return found?.price === 0;
};

export const getProductShipsTo = (
  country: string | null,
  item: Product,
): ProductShipsTo | undefined => {
  if (!country) return;

  return (
    item.shipsTo?.find((t) => t.iso2 == country || t.iso3 == country) ??
    item.shipsTo?.find((t) => t.everywhere)
  );
};

export const getProductHasAnyVariantWithStock = (item: Product) => {
  return item.variants?.some((v) => {
    const stock = Number(v.stock);
    return stock > 0;
  });
};

export const getProductHasAllVariantsWithStock = (item: Product) => {
  return item.variants?.every((v) => {
    const stock = Number(v.stock);
    return stock > 0;
  });
};

export const sortProductOptionsOrVariants = <
  T extends Exclude<Product['options'] | Product['variants'], undefined>,
>(
  values: T,
): T => {
  return values?.sort((a, b) => {
    return a.position - b.position;
  }) as T;
};

export const getProductHasDefaultVariant = (
  variants: Pick<ProductVariant, 'values'>[],
) => {
  return variants.length === 1 && variants[0].values.length === 0;
};

export const getProductFirstImage = (images: Product['images']) => {
  if (!images.length) return null;

  if (images[0].id < images[images.length - 1].id) return images[0];

  return images[images.length - 1];
};

export const getProductFirstVariantPrice = (variants: Product['variants']) => {
  // it should find the first one taking in count their position property

  if (!variants?.length) return null;
  const variant = variants.find((v) => v.position === 1);
  if (!variant) return null;
  return variant.price;
};
