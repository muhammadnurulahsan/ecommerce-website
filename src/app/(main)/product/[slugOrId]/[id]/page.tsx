import { getCategoriesByProduct } from '@/services/API/categories';
import {
  getProduct,
  getProductReviews,
  getProductRating,
  getSimilarProducts,
} from '@/services/API/products';
import axios from 'axios';
import { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import ProductPage from './ProductPage';
import { getUseProductReviewsKey } from '@/hooks/queries/swr-keys';
import { getStore } from '@/services/API/stores';
import { Product } from '@/types/products';
import routes from '@/constants/routes';

interface Props {
  params: { slugOrId: string; id: string };
}

export const revalidate = 60;

const getBasicData = async ({ params }: Pick<Props, 'params'>) => {
  const id = Number(params.id);
  // const slugAsNumber = Number(params.slugOrId);

  if (Number.isNaN(id) /*  || Number.isNaN(slugAsNumber) === false */) {
    return notFound();
  }

  let product: Product;
  try {
    product = await getProduct(id);
  } catch (error) {
    return notFound();
  }

  if (product.published === false) return notFound();
  if (params.slugOrId !== product.slug) {
    return permanentRedirect(routes.PRODUCTS.INFO(product.slug, id));
  }

  return { product, id };
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { product } = await getBasicData({ params });

  return {
    title: product.name,
  };
}

const Product = async ({ params }: Props) => {
  const { product, id } = await getBasicData({ params });

  const reviewsKey = getUseProductReviewsKey(id, { with_media: false });
  const queryReviewsKey = reviewsKey(0, null)?.toString();

  const reviewsWithImagesKey = getUseProductReviewsKey(id, {
    limit: 20,
    with_media: true,
  });
  const queryReviewsWithImagesKey = reviewsWithImagesKey(0, null)?.toString();

  try {
    const [
      store,
      categories,
      reviews,
      reviewsWithImages,
      rating,
      similarProducts,
    ] = await Promise.all([
      getStore(product.store?.slug),
      getCategoriesByProduct(id),
      queryReviewsKey ? getProductReviews(queryReviewsKey) : null,
      queryReviewsWithImagesKey
        ? getProductReviews(queryReviewsWithImagesKey)
        : null,
      getProductRating(id),
      getSimilarProducts(id),
    ]);

    return (
      <ProductPage
        store={store}
        similarProducts={similarProducts?.data?.map((p) => p._source)}
        product={product}
        categories={categories}
        reviews={reviews}
        reviewsWithImages={reviewsWithImages}
        rating={rating}
      />
    );
  } catch (error) {
    if (axios.isAxiosError(error)) {
      if (error.response?.status === 404) {
        console.error('not found product', id);
        console.error(error.response);
      } else {
        console.error(`An error loading some product data: ${id}`);
        console.error(error.response);
      }
    }

    return notFound();
  }
};

export default Product;
