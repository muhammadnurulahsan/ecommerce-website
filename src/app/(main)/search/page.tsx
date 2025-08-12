import routes from '@/constants/routes';
import { getCategories } from '@/services/API/categories';
import { getPromotion } from '@/services/API/promotions';
import Search from '@/views/search/Search';
import { searchParamNames, sortByParamName } from '@/views/search/param-names';
import { notFound, redirect } from 'next/navigation';

interface PageProps {
  searchParams: Record<
    keyof typeof searchParamNames | typeof sortByParamName,
    string | string[] | undefined
  >;
  params: {
    category?: string;
    promotionId?: string;
  };
}

export const metadata = {
  title: 'Search',
};

const SearchPage = async ({ searchParams, params }: PageProps) => {
  if (params.category) {
    const categoryParam = decodeURIComponent(params.category);
    const categoriesData = await getCategories();
    const category = categoriesData?.categories.find(
      (category) =>
        category.slug === categoryParam || category.name === categoryParam,
    );

    if (!category) {
      return notFound();
    }

    return (
      <Search
        searchParams={searchParams}
        category={category}
        promotionTitle={undefined}
        selectedProductIds={undefined}
      />
    );
  }

  if (params.promotionId) {
    const promoId = Number(params.promotionId);

    if (Number.isNaN(promoId)) {
      return notFound();
    }

    const promo = await getPromotion(promoId);

    if (!promo) {
      return notFound();
    }

    // INFO: we redirect to search so it's easier to handle the query params
    // this when the promo has not manual products
    if (promo.collectionType === 'AUTOMATIC') {
      return redirect(
        routes.SEARCH.INDEX({
          ...promo.queryParams,
        }),
      );
    }

    return (
      <Search
        searchParams={searchParams}
        category={undefined}
        promotionTitle={promo.title}
        selectedProductIds={
          promo.collectionType === 'MANUAL' ? promo.productIds : undefined
        }
      />
    );
  }

  return (
    <Search
      searchParams={searchParams}
      category={undefined}
      promotionTitle={undefined}
      selectedProductIds={undefined}
    />
  );
};

export default SearchPage;
