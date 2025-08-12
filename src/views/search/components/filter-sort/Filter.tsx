'use client';
import { useEffect, useMemo, useState } from 'react';
import { CaretDown, Funnel } from '@phosphor-icons/react/dist/ssr';
import { ProductFilters } from '@/types/products';
import { useParams, usePathname, useSearchParams } from 'next/navigation';
import { StyledButton } from './Buttons';
import { useActualCurrency } from '@/hooks/stores/useUserPreferencesStore';
import { formatPrice } from '@/utils/currency';
import { useDebounce } from '@/hooks/useDebounce';
import { parseAsFloat, useQueryStates } from 'next-usequerystate';
import { searchParamNames } from '../../param-names';
import { createQueryString } from '@/utils/query';
import routes from '@/constants/routes';
import {
  FilterDrawer,
  FilterDrawerRefinementListProps,
} from '@/ui-kit/drawers';

const LinkCheckbox = ({
  name,
  value,
  count,
  title,
  multiple,
  highlight,
}: {
  name: string;
  value: string;
  count: number;
  title: string;
  multiple?: boolean;
  highlight?: string;
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const params = useParams();

  const categoryParam = useMemo(() => {
    const categoryParamName = 'category';
    const categoryParam: string | undefined = Array.isArray(
      params?.[categoryParamName],
    )
      ? params?.[categoryParamName][0]
      : params?.[categoryParamName];

    return categoryParam;
  }, [params]);

  const href = useMemo(() => {
    const mySearchParams = new URLSearchParams(searchParams);
    let myPathname = pathname;

    if (categoryParam && name == searchParamNames.category) {
      myPathname = routes.SEARCH.INDEX({});
      mySearchParams.set(searchParamNames.category, categoryParam);
    }

    return createQueryString({
      name,
      value,
      searchParams: mySearchParams,
      multiple,
      pathname: myPathname,
    });
  }, [categoryParam, multiple, name, pathname, searchParams, value]);

  const checked = useMemo(() => {
    if (categoryParam && name == searchParamNames.category) {
      return categoryParam == value;
    }

    return searchParams.getAll(name).includes(value);
  }, [categoryParam, name, searchParams, value]);

  return (
    <FilterDrawer.Checkbox
      checked={checked}
      count={count}
      highlight={highlight || ''}
      multiple={!!multiple}
      title={title}
      href={href}
    />
  );
};

const RefinementList = ({
  attributeName,
  multiple,
  ...props
}: {
  attributeName: keyof typeof searchParamNames;
  multiple?: boolean;
} & Omit<FilterDrawerRefinementListProps, 'renderListItem'> &
  (
    | {
        searchable: true;
        searchablePlaceholder: string;
      }
    | {
        searchable: false;
        searchablePlaceholder: undefined;
      }
  )) => {
  return (
    <FilterDrawer.RefinementList
      renderListItem={(item, search) => (
        <LinkCheckbox
          name={attributeName}
          value={item.key}
          count={item.count}
          title={item.key}
          multiple={multiple}
          highlight={search}
        />
      )}
      {...props}
    />
  );
};

const Categories = ({
  categories,
}: {
  categories: ProductFilters['categories'];
}) => {
  return (
    <FilterDrawer.Item
      title="Category"
      value="category"
      content={
        <RefinementList
          items={categories.buckets.map((i) => ({
            key: i.key,
            count: i.doc_count,
          }))}
          attributeName={searchParamNames.category}
          showMore
          multiple
          searchable
          searchablePlaceholder="Search Categories"
        />
      }
    />
  );
};

const Brands = ({ brands }: { brands: ProductFilters['brands'] }) => {
  return (
    <FilterDrawer.Item
      title="Brands"
      value="brand"
      content={
        <RefinementList
          items={brands.buckets.map((i) => ({
            key: i.key,
            count: i.doc_count,
          }))}
          attributeName={searchParamNames.brand}
          multiple
          searchable
          searchablePlaceholder="Search Brands"
          showMore
        />
      }
    />
  );
};

const Price = ({
  maxPrice,
  minPrice,
}: {
  maxPrice: number | null;
  minPrice: number | null;
}) => {
  const myMinPrice = minPrice ? Math.round(minPrice) - 1 : 0;
  const myMaxPrice = maxPrice ? Math.round(maxPrice) + 1 : 100;

  const currency = useActualCurrency();
  const [isChanging, setIsChanging] = useState(false);
  const [prices, setPrices] = useQueryStates(
    {
      [searchParamNames.min_price]: parseAsFloat.withDefault(myMinPrice),
      [searchParamNames.max_price]: parseAsFloat.withDefault(myMaxPrice),
    },
    { history: 'push', shallow: false },
  );
  const [value, setValue] = useState<number[]>([
    prices[searchParamNames.min_price],
    prices[searchParamNames.max_price],
  ]);
  const debouncedValue = useDebounce(value, 500);

  useEffect(() => {
    // isChanging is needed to allow the user to go backwards with the browser
    if (!isChanging) {
      return;
    }
    if (
      prices[searchParamNames.min_price] !== debouncedValue[0] ||
      prices[searchParamNames.max_price] !== debouncedValue[1]
    ) {
      setPrices({
        [searchParamNames.min_price]: debouncedValue[0],
        [searchParamNames.max_price]: debouncedValue[1],
      });
      setIsChanging(false);
    }
  }, [debouncedValue, prices, setPrices, isChanging]);

  useEffect(() => {
    // when going backwards with the browser
    // we need to update the value of the slider
    setValue([
      prices[searchParamNames.min_price],
      prices[searchParamNames.max_price],
    ]);
  }, [prices]);

  return (
    <FilterDrawer.Item
      title="Price"
      value="price"
      content={
        <FilterDrawer.RangeSlider
          min={myMinPrice}
          max={myMaxPrice}
          value={value}
          onChange={(v) => {
            setIsChanging(true);
            setValue(v as number[]);
          }}
          getAriaLabel={(index) =>
            index === 0 ? 'Minimum price' : 'Maximum price'
          }
          formatValue={(v) => formatPrice(v, { currency, shouldRound: true })}
        />
      }
      hideDivider
    />
  );
};

export const FilterBtn = ({
  filters,
  appliedFiltersCount: appliedCount,
  total,
}: {
  filters: ProductFilters;
  appliedFiltersCount: number;
  total: number;
}) => {
  const [open, setOpen] = useState(false);
  const onClose = () => setOpen(false);
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const clearHref = useMemo(() => {
    if (searchParams.size && searchParams.has(searchParamNames.q)) {
      return (
        pathname +
        '?' +
        searchParamNames.q +
        '=' +
        searchParams.get(searchParamNames.q)
      );
    }
    return pathname;
  }, [pathname, searchParams]);

  return (
    <>
      <FilterDrawer
        clearFiltersHref={clearHref}
        open={open}
        onClose={onClose}
        total={total}
        appliedFiltersCount={appliedCount}
        items={[
          <FilterDrawer.Item
            key="sale"
            title="Sale"
            value="sale"
            content={
              <LinkCheckbox
                name={searchParamNames.with_discount}
                value="true"
                count={filters.with_discount.doc_count}
                title="On Sale"
              />
            }
          />,
          <FilterDrawer.Item
            title="Shipping"
            value="shipping"
            key="shipping"
            content={
              <LinkCheckbox
                name={searchParamNames.free_shipping}
                value="true"
                count={filters.free_shipping.doc_count}
                title="Free Shipping"
              />
            }
          />,

          <Categories categories={filters.categories} key="categories" />,
          <Brands brands={filters.brands} key="brands" />,
          <Price
            key="price"
            maxPrice={filters.max_price.value}
            minPrice={filters.min_price.value}
          />,
        ]}
      />
      <StyledButton onClick={() => setOpen(!open)}>
        <Funnel size={18} />
        Filter
        {!!appliedCount && (
          <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-primary-main text-xs font-semibold text-white">
            {appliedCount}
          </span>
        )}
        <CaretDown size={16} weight="bold" className="text-text-secondary" />
      </StyledButton>
    </>
  );
};
