import routes from '@/constants/routes';
import { getProduct } from '@/services/API/products';
import { Product } from '@/types/products';
import { notFound, permanentRedirect } from 'next/navigation';

interface Props {
  params: { slugOrId: string };
}

const ProductRedirectPage = async ({ params }: Props) => {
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

  if (product) {
    return permanentRedirect(routes.PRODUCTS.INFO(product.slug, product.id));
  }

  return notFound();
};

export default ProductRedirectPage;
