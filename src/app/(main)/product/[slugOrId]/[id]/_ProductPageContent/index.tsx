import { useMemo, ReactNode, Suspense } from 'react';
import { CustomContainer } from '@/ui-kit/containers';
import ProductCarousel from '@/components/carousel/ProductCarousel';
import type { Product } from '@/types/products';
import routes from '@/constants/routes';
import SimilarProductList from './SimilarProductList';
import { Breadcrumbs } from '@/ui-kit/breadcrumbs';
import { Category } from '@/types/categories';
import { GetProductReviewsResponse } from '@/services/API/products';

import { Store } from '@/types/stores';
import { ProductInfo } from './ProductInfo';
import ViewedProductHandler from './ViewedProductHandler';
import ProductJsonLd from './ProductJsonLd';
import { ProductInfoAccordion } from './ProductInfoAccordion';
import ProductInfoTabs from './ProductInfoTabs';

export interface TabPanelProps {
  children?: ReactNode;
  index: number;
  value: number;
}

const ProductPage = ({
  product,
  categories,
  reviews,
  store,
}: {
  product: Product;
  store: Store;
  categories: Category[];
  reviews: GetProductReviewsResponse | null;
}) => {
  const productImages = useMemo(
    () =>
      product?.images.map((image, index) => ({
        url: image.url,
        title: `${product.name} Image ${index}`,
      })),
    [product],
  );

  return (
    <div>
      <Suspense>
        <ViewedProductHandler product={product} />
      </Suspense>
      <ProductJsonLd product={product} reviews={reviews} />
      <CustomContainer>
        <Breadcrumbs
          sx={{
            display: {
              xs: 'none',
              sm: 'block',
            },
            margin: 0,
          }}
          links={[
            {
              name: 'Home',
              href: routes.INDEX,
            },
            ...categories.map((c, i) => ({
              name: c.name,
              href:
                i === 0 && !c.isProductType
                  ? routes.CATALOG.INFO(c.slug, c.id)
                  : routes.CATEGORIES.INFO(c.name),
            })),
            {
              name: product.name,
            },
          ]}
        />
        <div className="m-0 flex flex-col justify-between gap-8 sm:mt-8 md:flex-row">
          <div className="flex-1">
            <ProductCarousel slides={productImages} product={product} />
          </div>
          <div className="flex flex-1 flex-col gap-4 md:gap-8">
            <ProductInfo product={product} />
            <ProductInfoAccordion product={product} store={store} />
          </div>
        </div>
        <div className="mt-10 sm:mt-16">
          <ProductInfoTabs product={product} />
          <SimilarProductList productId={product.id} />
        </div>
      </CustomContainer>
    </div>
  );
};

export default ProductPage;
