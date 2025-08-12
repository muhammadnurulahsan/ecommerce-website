import { getProduct } from '@/services/API/products';
import ReviewPage from './ReviewPage';
import { notFound, permanentRedirect, redirect } from 'next/navigation';
import routes from '@/constants/routes';

export const metadata = {
  title: 'Review',
};

export const revalidate = 60;

const ProductReview = async ({
  params,
  searchParams,
}: {
  params: { slugOrId: string; id: string };
  searchParams: {
    orderItem?: string;
  };
}) => {
  const id = Number(params.id);
  const orderItemId = Number(searchParams.orderItem);

  if (!orderItemId || isNaN(id) || isNaN(orderItemId)) {
    // const slugOrIdNumber = Number(params.slugOrId);

    // we expect it to be an slug text and no number
    // if (Number.isNaN(slugOrIdNumber) === false) {
    //   return notFound();
    // }

    return redirect(routes.PRODUCTS.INFO(params.slugOrId, id));
  }

  const product = await getProduct(id);

  if (!product.published) {
    return notFound();
  }

  if (params.slugOrId !== product.slug) {
    return permanentRedirect(
      routes.PRODUCTS.REVIEW({
        orderItemId,
        id: product.id,
        slug: product.slug,
      }),
    );
  }

  return <ReviewPage product={product} orderItemId={orderItemId} />;
};

export default ProductReview;
