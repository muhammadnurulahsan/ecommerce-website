import { ProductGridCarousel } from '@/components/carousel/ProductGridCarousel';
import { getProducts } from '@/services/API/products';
import { Suspense } from 'react';
import type { ProductSectionProps } from '.';
import { SectionContainerRender } from '../SectionContainer/SectionContainer.render';
import ProductsCardView from '@/components/productCard/ProductsCardView';
import { getUserPreferencesCookie } from '@/lib/cookies-ssr';
import routes from '@/constants/routes';

const ProductSectionContent = async ({
  variant,
  queryParams,
  carouselOnMobile,
  limit,
  ids,
}: ProductSectionProps) => {
  const preferences = getUserPreferencesCookie();
  const currency = preferences?.currency_code;
  const shippingCountry = preferences?.country_code;

  const [products] = await Promise.allSettled([
    getProducts({
      ...queryParams,
      ids,
      currency: currency || undefined,
      shipping_country: shippingCountry || undefined,
      withAggs: false,
    }),
  ]);

  const allProducts =
    products.status === 'fulfilled'
      ? (products.value?.results?.results?.map((p) => p._source) || []).slice(
          0,
          limit,
        )
      : [];

  return variant === 'grid' ? (
    <ProductsCardView
      products={allProducts}
      carouselOnMobile={carouselOnMobile}
    />
  ) : (
    <ProductGridCarousel products={allProducts} />
  );
};

export const ProductSectionRender = ({
  variant,
  ids,
  ...props
}: ProductSectionProps) => {
  return (
    <SectionContainerRender
      {...props}
      viewAll={routes.SEARCH.INDEX({
        ...(props.queryParams || {}),
        ...(ids ? { ids } : {}),
      })}
    >
      <Suspense
        fallback={
          variant === 'grid' ? (
            <ProductGridCarousel loading products={[]} />
          ) : (
            <ProductsCardView products={[]} loading />
          )
        }
      >
        <ProductSectionContent variant={variant} ids={ids} {...props} />
      </Suspense>
    </SectionContainerRender>
  );
};
