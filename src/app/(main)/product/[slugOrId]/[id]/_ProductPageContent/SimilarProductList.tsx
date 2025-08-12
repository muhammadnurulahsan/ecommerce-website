'use client';
import { useSimilarProducts } from '@/hooks/queries/useSimilarProducts';
import { SectionContainer } from '@/ui-kit/containers';
import { ProductGridCarousel } from '@/components/carousel/ProductGridCarousel';

interface Props {
  productId: number;
}

const SimilarProductList = ({ productId }: Props) => {
  const { similarProducts = [], isLoading } = useSimilarProducts(productId);

  return !isLoading && !similarProducts?.length ? null : (
    <div className="mt-24">
      <SectionContainer title="Similar Products">
        <ProductGridCarousel products={similarProducts} loading={isLoading} />
      </SectionContainer>
    </div>
  );
};

export default SimilarProductList;
