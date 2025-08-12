import SectionContainer, {
  SectionContainerProps,
  sectionContainerDefaultProps,
} from '../SectionContainer';
import { useMemo } from 'react';
import { GetProductsParams } from '@/services/API/products';
import ProductsCardView from '@/components/productCard/ProductsCardView';
import { ProductGridCarousel } from '@/components/carousel/ProductGridCarousel';
import { UserComponent } from '@/components/editor/types';
import ProductSectionSettings from './ProductSection.settings';
import useProducts from '@/hooks/queries/useProducts';
import { Product } from '@/types/products';
import { isGetProductsDisabled, isGetSelectedProductsDisabled } from './utils';
import {
  useActualCurrency,
  useActualShippingCountry,
} from '@/hooks/stores/useUserPreferencesStore';
import { ConditionalWrapper } from '@/ui-kit/containers';
import routes from '@/constants/routes';

export type ProductSectionProps = {
  ids?: number[];
  queryParams?: GetProductsParams;
  variant: 'carousel' | 'grid';
  carouselOnMobile?: boolean;
  limit?: number;
} & Omit<SectionContainerProps, 'children'>;

const productSectionDefaultProps: ProductSectionProps = {
  ...sectionContainerDefaultProps,
  variant: 'carousel',
};

const ProductSectionContent = ({
  variant,
  queryParams,
  ids,
  carouselOnMobile,
  limit,
}: ProductSectionProps) => {
  const isSelectedDisabled = isGetSelectedProductsDisabled(ids);
  const isDynamicDisabled = isGetProductsDisabled(queryParams);

  const currency = useActualCurrency();
  const shippingCountry = useActualShippingCountry();

  const { isFetching: isLoading, products: data } = useProducts(
    {
      ...queryParams,
      ids,
      withAggs: false,
      currency: currency || undefined,
      shipping_country: shippingCountry || undefined,
    },
    {
      isDisabled: isDynamicDisabled && isSelectedDisabled,
    },
  );

  const loading = isLoading;

  const allProducts = useMemo<Product[]>(
    () => (data?.results.results.map((p) => p._source) || []).slice(0, limit),
    [data?.results.results, limit],
  );

  if (isSelectedDisabled && isDynamicDisabled) {
    return (
      <div className="relative">
        <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 bg-error-main p-2 text-center text-lg font-semibold text-white">
          Please select products or add dynamic query
        </div>
      </div>
    );
  }

  return (
    <ConditionalWrapper
      condition={!isSelectedDisabled && !isDynamicDisabled}
      wrapper={(children) => (
        <div className="relative">
          <div className="absolute left-1/2 top-1/2 z-10 -translate-x-1/2 -translate-y-1/2 bg-error-main p-2 text-center text-lg font-semibold text-white">
            Selecting and adding dynamic query at the same time might cause less
            products to be displayed
          </div>
          {children}
        </div>
      )}
    >
      {variant === 'grid' ? (
        <ProductsCardView
          products={allProducts}
          carouselOnMobile={carouselOnMobile}
          loading={loading}
        />
      ) : (
        <ProductGridCarousel products={allProducts} loading={loading} />
      )}
    </ConditionalWrapper>
  );
};

const ProductSection: UserComponent<ProductSectionProps> = ({
  variant,
  ids,
  carouselOnMobile,
  ...props
}) => {
  return (
    <SectionContainer
      {...props}
      viewAll={routes.SEARCH.INDEX({
        ...(props.queryParams || {}),
        ...(ids ? { ids } : {}),
      })}
    >
      <ProductSectionContent
        variant={variant}
        ids={ids}
        carouselOnMobile={carouselOnMobile}
        {...props}
      />
    </SectionContainer>
  );
};

ProductSection.craft = {
  props: productSectionDefaultProps,
  related: {
    settings: ProductSectionSettings,
  },
  custom: {
    displayName: 'Product Section',
  },
};

export default ProductSection;
