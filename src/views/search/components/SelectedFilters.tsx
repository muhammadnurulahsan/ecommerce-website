'use client';
import { SearchParamNameKeys } from '../param-names';
import { usePathname, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { createQueryString } from '@/utils/query';
import { formatPrice } from '@/utils/currency';
import { Chip } from '@/ui-kit/chip';
import routes from '@/constants/routes';

export const SelectedFilters = ({
  selectedFilters,
  currency,
}: {
  selectedFilters: Record<
    SearchParamNameKeys,
    string | string[] | undefined | boolean
  >;
  currency: string | undefined;
}) => {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  return (
    <div className="flex flex-wrap gap-3">
      {Object.entries(selectedFilters).map(([key, value], _, array) => {
        let pathNameToUse = pathname;
        const searchParamsToUse = new URLSearchParams(searchParams);
        const myKey = key as SearchParamNameKeys;

        if (!value) return null;

        let label: string | string[] | null = null;

        if (myKey === 'free_shipping') {
          label = 'Free Shipping';
        }
        if (myKey === 'with_discount') {
          label = 'On Sale';
        }
        if (myKey === 'category' || myKey === 'brand') {
          label = Array.isArray(value) ? value : value.toString();

          if (myKey === 'category' && array.length === 1) {
            pathNameToUse = routes.SEARCH.INDEX({});
            // we make sure to add a category to search params
            // so it will be removed by createQueryString and redirect to search page
            // this because it didn't made anything on category page
            searchParamsToUse.append('category', value.toString());
          }
        }

        if (myKey === 'min_price' && Number.isNaN(Number(value)) === false) {
          label = `Min price: ${formatPrice(Number(value), {
            currency,
            shouldRound: true,
          })}`;
        }

        if (myKey === 'max_price' && Number.isNaN(Number(value)) === false) {
          label = `Max price: ${formatPrice(Number(value), {
            currency,
            shouldRound: true,
          })}`;
        }

        if (!label || !label?.length) {
          return null;
        }

        if (Array.isArray(label)) {
          return label.map((l) => (
            <Link
              href={createQueryString({
                name: key,
                value: l,
                searchParams: searchParamsToUse,
                pathname: pathNameToUse,
                multiple: true,
              })}
              legacyBehavior
              passHref
              key={key}
            >
              <Chip
                label={l}
                clickable
                onDelete={() => {
                  //
                }}
              />
            </Link>
          ));
        }

        return (
          <Link
            key={key}
            href={createQueryString({
              name: key,
              value: Array.isArray(value)
                ? value[0].toString()
                : value.toString(),
              searchParams: searchParamsToUse,
              pathname: pathNameToUse,
            })}
            legacyBehavior
            passHref
          >
            <Chip
              key={key}
              label={label}
              clickable
              onDelete={() => {
                //
              }}
            />
          </Link>
        );
      })}
    </div>
  );
};
