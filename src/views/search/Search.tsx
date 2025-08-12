import { CustomContainer } from '@/ui-kit/containers';
import { Typography } from '@mui/material';
import { GetProductsParams, getProducts } from '@/services/API/products';
import ProductsCardView from '@/components/productCard/ProductsCardView';
import { FilterBtn } from './components/filter-sort/Filter';
import { SortBtn } from './components/filter-sort/SortBy';
import {
  SearchParamNameKeys,
  searchParamNames,
  sortByParamName,
} from './param-names';
import { SearchPagePagination } from './components/Pagination';
import {
  parseAsBoolean,
  parseAsString,
  parseAsFloat,
} from 'next-usequerystate/parsers';
import { getUserPreferencesCookie } from '@/lib/cookies-ssr';
import { Category } from '@/types/categories';
import { getCategories } from '@/services/API/categories';
import { Breadcrumbs } from '@/ui-kit/breadcrumbs';
import routes from '@/constants/routes';
import { SelectedFilters } from './components/SelectedFilters';
import SearchHistoryHandler from './components/SearchHistoryHandler';
import { getPaginationFilters } from '@/utils/pagination';
import { pick } from '@/utils/specific/pick';
import { omitBy } from '@/utils/specific/omitBy';

interface SearchProps {
  searchParams: Record<
    keyof typeof searchParamNames | typeof sortByParamName,
    string | string[] | undefined
  >;
  selectedProductIds: number[] | undefined;
  promotionTitle: string | undefined;
  category: Category | undefined;
}
// parseAsArrayOf causes the array to have only one element, DONT USE
// const arrayStringParser = parseAsArrayOf(parseAsString).withDefault([]);
// const arrayIntegerParser = parseAsArrayOf(parseAsInteger).withDefault([]);

const getData = async ({
  category,
  searchParams,
  selectedProductIds,
}: SearchProps) => {
  const userPreferencies = getUserPreferencesCookie();
  const query = parseAsString.parseServerSide(searchParams.q);

  const searchParamsParsed = {
    ids: searchParams.ids || selectedProductIds || undefined,
    sort_by:
      (parseAsString.parseServerSide(
        searchParams.sort_by,
      ) as GetProductsParams['sort_by']) || undefined,
    with_discount:
      parseAsBoolean.parseServerSide(searchParams.with_discount) || undefined,
    free_shipping:
      parseAsBoolean.parseServerSide(searchParams.free_shipping) || undefined,
    q: query || undefined,
    brand: searchParams.brand || undefined,
    min_price:
      parseAsFloat.parseServerSide(searchParams.min_price) ?? undefined,
    max_price:
      parseAsFloat.parseServerSide(searchParams.max_price) ?? undefined,
    category: searchParams.category || category?.name,
  };

  const { limit, offset } = getPaginationFilters(
    new URLSearchParams(searchParams as Record<string, string>),
    null,
  );

  const products = await getProducts({
    withAggs: true,
    ids: searchParamsParsed.ids,
    sort_by: searchParamsParsed.sort_by,
    with_discount: searchParamsParsed.with_discount,
    free_shipping: searchParamsParsed.free_shipping,
    q: searchParamsParsed.q,
    brand: searchParamsParsed.brand,
    price: {
      lte: searchParamsParsed.max_price,
      gte: searchParamsParsed.min_price,
    },
    category: searchParamsParsed.category,
    currency: userPreferencies?.currency_code,
    shipping_country: userPreferencies?.country_code,
    limit,
    offset,
  });

  const selectedFilters = omitBy(
    Object.assign(
      pick(searchParams, Object.keys(searchParamNames)),
      searchParamsParsed,
    ),
    (v, key) =>
      Boolean(Array.isArray(v) && v.length === 0) ||
      !v ||
      (key as SearchParamNameKeys) === 'ids',
  );

  let filtersCount = Object.keys(selectedFilters).length;

  // we try to count min_price and max_price as only one filter
  if (
    searchParams?.min_price !== undefined &&
    searchParams?.max_price !== undefined
  ) {
    filtersCount = filtersCount - 1;
  }

  // we try to avoid counting q as a filter
  if (searchParams.q !== undefined) {
    filtersCount = filtersCount - 1;
  }

  const categories = category
    ? await getCategories().then((d) => d.categories || [])
    : null;
  const foundCategory: Category | null = category?.id
    ? categories?.find((c) => c.id === category.id) ?? null
    : null;

  const breadcrumbs: Category[] = category ? [category] : [];

  function getParent(category: Category) {
    const parent = categories?.find((c) => c.id === category.parentId);
    if (parent) {
      breadcrumbs.push(parent);
      getParent(parent);
    }
  }

  if (foundCategory) {
    getParent(foundCategory);
    breadcrumbs.reverse();
  }

  return {
    selectedFilters,
    filtersCount,
    products,
    query,
    category,
    breadcrumbs,
    currency: userPreferencies?.currency_code,
  };
};

const Search = async ({
  searchParams,
  category: categoryProp,
  selectedProductIds,
  promotionTitle,
}: SearchProps) => {
  const {
    products,
    filtersCount,
    query,
    breadcrumbs,
    selectedFilters,
    currency,
  } = await getData({
    category: categoryProp,
    searchParams,
    selectedProductIds,
    promotionTitle,
  });

  return (
    <CustomContainer>
      <SearchHistoryHandler
        products={products.results.results.map((p) => p._source)}
        keyword={(selectedFilters.q as string) || null}
      />
      <div className="mt-6 space-y-4 md:space-y-6">
        <div className="flex flex-col gap-10">
          {!!breadcrumbs.length && (
            <Breadcrumbs
              links={breadcrumbs.map((b) => ({
                name: b.name,
                href: routes.CATEGORIES.INFO(b.name),
              }))}
            />
          )}
          <div className="flex gap-2">
            <Typography
              component="h1"
              className="text-[28px] font-semibold text-text-primary md:text-[40px]"
            >
              {query && `Search results for "${query}"`}
              {!query && !categoryProp?.name && !promotionTitle && 'Search'}
              {!query && categoryProp?.name && categoryProp.name}
              {!query && promotionTitle && promotionTitle}
            </Typography>

            <Typography
              component="span"
              className="text-sm font-medium text-grey-dark"
            >
              {products.total} {products.total === 1 ? 'Item' : 'Items'}
            </Typography>
          </div>
        </div>
        <div className="flex justify-between gap-4">
          <FilterBtn
            filters={products.results.filters}
            appliedFiltersCount={filtersCount}
            total={products.total}
          />
          <SortBtn />
        </div>

        <SelectedFilters
          selectedFilters={selectedFilters}
          currency={currency}
        />

        {!!products.results.results.length && (
          <ProductsCardView
            products={products.results.results.map((p) => p._source)}
          />
        )}
        {!products.results.results.length && (
          <div className="flex h-[200px] items-center justify-center">
            <Typography className="text-base font-semibold">
              No results found for your search
            </Typography>
          </div>
        )}

        {!!products.total && <SearchPagePagination total={products.total} />}
      </div>
    </CustomContainer>
  );
};

export default Search;
