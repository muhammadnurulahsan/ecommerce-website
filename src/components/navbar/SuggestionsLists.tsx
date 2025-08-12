import routes from '@/constants/routes';
import { useProductSuggestionsAutocomplete } from '@/hooks/queries/useProductSuggestionsAutocomplete';
import { useSearchHistoryActions } from '@/hooks/search-history/useSearchHistoryActions';
import { useActualCurrency } from '@/hooks/stores/useUserPreferencesStore';
import { Product } from '@/types/products';
import { IconButton } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';
import { autocompleteHighlight } from '@/utils/autocomplete-highlight';
import { formatPrice, calculatePrice } from '@/utils/currency';
import {
  getProductFirstImage,
  getProductFirstVariantPrice,
} from '@/utils/products';
import { X } from '@phosphor-icons/react/dist/ssr';
import { cx } from 'cva';
import Image from 'next/image';
import Link from 'next/link';
import { HTMLAttributes, MouseEvent } from 'react';

type Suggestion = ReturnType<
  typeof useProductSuggestionsAutocomplete
>['data']['recent'][number];

interface SuggestionListItemProps {
  result: Suggestion;
  onClear?: (e: MouseEvent<HTMLButtonElement>, item: Suggestion) => void;
  handleClose: () => void;
  search: string;
  highlight?: boolean;
}

export const SUGGESTIONS_LIST_TITLES = {
  recent: 'RECENT SEARCHES',
  products: 'TOP SUGGESTIONS',
  suggestions: (count: number) => `RESULTS (${count})`,
};

export const SuggestionsListSectionTitle = ({
  children,
}: {
  children: string;
}) => {
  return (
    <li className="px-4 text-base/normal font-semibold uppercase text-text-secondary md:text-sm/normal">
      {children}
    </li>
  );
};

export const ProductsSuggestionsList = ({
  products,
  handleClose,
}: {
  products: Product[];
  handleClose: () => void;
}) => {
  return (
    <ul className="flex flex-col gap-2">
      <SuggestionsListSectionTitle>
        {SUGGESTIONS_LIST_TITLES.products}
      </SuggestionsListSectionTitle>
      {products.map((p) => (
        <ProductsSuggestionsListItem
          product={p}
          handleClose={handleClose}
          key={p.id}
        />
      ))}
    </ul>
  );
};

export const ProductsSuggestionsListItem = ({
  product: p,
  handleClose,
  className,
  ...props
}: {
  product: Product;
  handleClose: () => void;
} & HTMLAttributes<HTMLLIElement>) => {
  const currency = useActualCurrency();
  return (
    <li className={cx('px-4', className)} {...props}>
      <Link
        className="flex w-full items-center justify-between overflow-hidden rounded-lg border border-solid border-grey-main  py-3"
        href={routes.PRODUCTS.INFO(p.slug, p.id)}
        onClick={handleClose}
      >
        <div className="flex items-center gap-3 px-3">
          <div
            style={{
              height: '42px',
              width: '42px',
            }}
            className="relative overflow-hidden rounded"
          >
            <Image
              src={getProductFirstImage(p.images)?.url || ''}
              alt={p.name}
              fill
              sizes="42px"
              className="object-cover"
            />
          </div>
          <Typography className="w-[150px] text-xs/normal font-semibold" noWrap>
            {p.name}
          </Typography>
        </div>
        <Typography className="px-3 text-xs/normal font-semibold">
          {formatPrice(
            calculatePrice({
              price: getProductFirstVariantPrice(p.variants) || p.price,
              discount: p.discount,
            }).total,
            {
              currency,
              shouldRound: true,
            },
          )}
        </Typography>
      </Link>
    </li>
  );
};

export const SuggestionList = ({
  results,
  title,
  onClear,
  search,
  highlight = true,
  handleClose,
}: Pick<
  SuggestionListItemProps,
  'onClear' | 'search' | 'highlight' | 'handleClose'
> & {
  results: Suggestion[];
  title: string;
}) => {
  return (
    <ul>
      <SuggestionsListSectionTitle>{title}</SuggestionsListSectionTitle>
      {results.map((r) => (
        <SuggestionListItem
          key={r.id}
          result={r}
          handleClose={handleClose}
          highlight={highlight}
          onClear={onClear}
          search={search}
        />
      ))}
    </ul>
  );
};

export const SuggestionListItem = ({
  result: r,
  onClear,
  search,
  handleClose,
  highlight,
  className,
  ...props
}: SuggestionListItemProps & HTMLAttributes<HTMLLIElement>) => (
  <li
    key={r.id}
    className={cx(
      'flex items-center justify-between gap-2 px-4 text-base/normal font-medium',
      className,
    )}
    {...props}
  >
    <Link
      className="flex-1 py-4"
      href={routes.SEARCH.INDEX({
        q: r.keyword,
      })}
      prefetch={false}
      onClick={handleClose}
    >
      {highlight
        ? autocompleteHighlight(r.keyword, search, {
            findAllOccurrences: true,
          }).map((part, index) => {
            return (
              <span
                key={index}
                style={{
                  fontWeight: part.highlight ? 'bold' : 'inherit',
                }}
              >
                {part.text}
              </span>
            );
          })
        : r.keyword}
    </Link>
    {onClear && (
      <div className="py-4">
        <IconButton
          className="p-0"
          onClick={(e) => {
            onClear(e, r);
          }}
        >
          <X size={18} className="text-text-secondary" />
        </IconButton>
      </div>
    )}
  </li>
);

export const RecentSearchesSuggestionsList = ({
  items,
  search,
  handleClose,
}: {
  items: Suggestion[];
  search: string;
  handleClose: () => void;
}) => {
  const { markAsHidden } = useSearchHistoryActions();
  return (
    <SuggestionList
      title={SUGGESTIONS_LIST_TITLES.recent}
      results={items}
      onClear={async (_, item) => {
        if (typeof item.id === 'string') return;
        await markAsHidden(item.id);
      }}
      handleClose={handleClose}
      highlight={false}
      search={search}
    />
  );
};
