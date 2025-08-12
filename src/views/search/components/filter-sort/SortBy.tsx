'use client';
import {
  CaretDown,
  Check,
  SortAscending,
} from '@phosphor-icons/react/dist/ssr';
import { StyledButton } from './Buttons';
import useMenu from '@/hooks/useMenu';
import { Menu, MenuItem } from '@/ui-kit/menu';
import { GetProductsParams } from '@/services/API/products';
import { sortByParamName } from '../../param-names';
import { createQueryString } from '@/utils/query';
import { usePathname, useSearchParams } from 'next/navigation';
import { useMemo } from 'react';

const sortOptions: {
  label: string;
  value: Required<GetProductsParams>['sort_by'] | '';
  hidden?: boolean;
}[] = [
  {
    label: 'Featured',
    value: '',
  },
  {
    label: 'Newest',
    value: 'date_desc',
  },
  {
    label: 'Best Selling',
    value: 'best_seller',
  },
  {
    label: 'Price: High to Low',
    value: 'price_desc',
  },
  {
    label: 'Price: Low to High',
    value: 'price_asc',
  },
  {
    label: 'Most Reviews',
    value: 'reviews_desc',
  },
  {
    label: 'Rating: Low to High',
    value: 'rating_asc',
    hidden: true,
  },
  {
    label: 'Rating: High to Low',
    value: 'rating_desc',
    hidden: true,
  },
];

export const SortBtn = () => {
  const { buttonAria, menuAria, open, handleClick, handleClose, anchorEl } =
    useMenu();

  const pathname = usePathname();
  const searchParams = useSearchParams();

  const sortBy = useMemo(
    () => searchParams.get(sortByParamName) ?? '',
    [searchParams],
  );
  return (
    <>
      <Menu
        anchorEl={anchorEl}
        open={open}
        onClose={handleClose}
        {...menuAria}
        slotProps={{
          paper: {
            className: 'w-[220px]',
          },
        }}
      >
        {sortOptions.map((option, i) => {
          const selected = option.value === sortBy;
          if (option.hidden && option.value !== sortBy) {
            return null;
          }

          const href = createQueryString({
            name: sortByParamName,
            value: option.value,
            searchParams: searchParams,
            pathname,
          });

          return (
            <MenuItem
              key={option.value}
              divider={i !== sortOptions.length - 1}
              selected={selected}
              href={href}
              onClick={handleClose}
            >
              <div className="flex w-full items-center justify-between">
                {option.label}
                {selected && <Check size={16} />}
              </div>
            </MenuItem>
          );
        })}
      </Menu>
      <StyledButton {...buttonAria} onClick={handleClick}>
        <SortAscending size={18} />
        <span>
          <span className="hidden md:inline-block">Sort by:</span>

          <span className="text-primary-main">
            {' '}
            {sortOptions.find((option) => option.value === sortBy)?.label ??
              'Featured'}
          </span>
        </span>
        <CaretDown size={16} weight="bold" className="text-text-secondary" />
      </StyledButton>
    </>
  );
};
