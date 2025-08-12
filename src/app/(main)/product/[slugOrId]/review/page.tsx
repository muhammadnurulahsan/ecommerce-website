import { getProduct } from '@/services/API/products';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import { Product } from '@/types/products';
import routes from '@/constants/routes';

const ProductAddReviewRedirect = async ({
  params,
  searchParams,
}: {
  params: { slugOrId: string };
  searchParams: {
    orderItem?: string;
  };
}) => {
  const id = Number(params.slugOrId);

  if (Number.isNaN(id)) {
    return notFound();
  }

  let product: Product | null = null;

  try {
    product = await getProduct(id);
  } catch (_) {
    return notFound();
  }

  if (!product?.published) {
    return notFound();
  }

  const orderItemId = Number(searchParams.orderItem);

  if (!orderItemId) {
    return redirect(routes.PRODUCTS.INFO(product.slug, product.id));
  }

  return permanentRedirect(
    routes.PRODUCTS.REVIEW({
      id: product.id,
      slug: product.slug,
      orderItemId,
    }),
  );
};

export default ProductAddReviewRedirect;
