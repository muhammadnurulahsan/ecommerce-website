import { Drawer, Slider, SliderProps } from '@mui/material';
import React, {
  ChangeEvent,
  ComponentProps,
  Fragment,
  ReactElement,
  ReactNode,
  useMemo,
  useState,
} from 'react';
import { Typography } from '../typography';
import {
  Accordion,
  AccordionItem as UIAccordionItem,
  AccordionDetails,
  AccordionSummary,
} from '@/ui-kit/accordions';
import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import { Divider } from '../divider';
import { Button, ContainedButton } from '../buttons';
import { FormCheckbox, SearchInput } from '../inputs';
import { autocompleteHighlight } from '@/utils/autocomplete-highlight';
import { ConditionalWrapper } from '../containers';
import Link from 'next/link';

interface RefinementListItem {
  key: string;
  count: number;
}

export type FilterDrawerRefinementListProps = {
  showMore?: boolean;
  items: RefinementListItem[];
  renderListItem: (item: RefinementListItem, search: string) => ReactNode;
} & (
  | {
      searchable: true;
      searchablePlaceholder: string;
    }
  | {
      searchable: false;
      searchablePlaceholder: undefined;
    }
);

export type FilterDrawerCheckboxProps = {
  checked: boolean;
  count: number | null;
  title: string;
  multiple: boolean;
  highlight: string;
} & (
  | {
      onChange: (e: ChangeEvent<HTMLInputElement>) => void;
      href?: undefined;
    }
  | {
      onChange?: undefined;
      href: string;
    }
);

const FilterDrawerItem = ({
  title,
  value,
  content,
  hideDivider,
}: {
  title: string;
  value: string;
  content: ReactNode;
  hideDivider?: boolean;
}) => {
  return (
    <>
      <UIAccordionItem value={value} className="border-none">
        <AccordionSummary
          className="px-6 text-lg font-semibold"
          expandIcon={<CaretDown size={20} className="text-grey-dark" />}
        >
          {title}
        </AccordionSummary>

        <AccordionDetails>
          <div className="px-6 pt-4">{content}</div>
        </AccordionDetails>
      </UIAccordionItem>
      {!hideDivider && (
        <div className="px-6">
          <Divider />
        </div>
      )}
    </>
  );
};

const Checkbox = ({
  count,
  title,
  highlight,
  checked,
  href,
  onChange,
}: FilterDrawerCheckboxProps) => {
  return (
    <ConditionalWrapper
      condition={!!href}
      wrapper={(c) => (
        <Link passHref href={href || ''} prefetch={false}>
          {c}
        </Link>
      )}
    >
      <FormCheckbox
        checked={checked}
        onChange={onChange}
        label={
          <span className="font-medium">
            {highlight
              ? autocompleteHighlight(title, highlight).map((part) => {
                  return (
                    <Fragment key={part.text}>
                      {part.highlight ? <mark>{part.text}</mark> : part.text}
                    </Fragment>
                  );
                })
              : title}{' '}
            {count !== null && (
              <>
                <span className="sr-only">
                  {count} {count === 1 ? 'Item' : 'Items'}
                </span>
                <span aria-hidden className="text-grey-dark">
                  ({count})
                </span>
              </>
            )}
          </span>
        }
      />
    </ConditionalWrapper>
  );
};

const RefinementList = ({
  searchable,
  items,
  showMore,
  searchablePlaceholder,
  renderListItem,
}: FilterDrawerRefinementListProps) => {
  const [search, setSearch] = useState('');
  const [isShowMore, setIsShowMore] = useState(false);
  const limit = 5;

  const itemsToShow = useMemo(() => {
    if (search) {
      return items.filter((c) =>
        c.key.toLowerCase().includes(search.toLowerCase()),
      );
    }
    if (isShowMore) {
      return items;
    }

    return items.slice(0, limit);
  }, [items, isShowMore, search]);

  return (
    <div className="flex flex-col gap-4">
      {searchable && (
        <SearchInput
          hideSearchButton
          label={searchablePlaceholder}
          placeholder={searchablePlaceholder}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      )}
      {!!itemsToShow.length && (
        <ul className="m-0 list-none space-y-4 p-0">
          {itemsToShow.map((item) => (
            <li key={item.key} className="m-0 p-0">
              {renderListItem(item, search)}
            </li>
          ))}
        </ul>
      )}
      {Boolean(!search && showMore && items.length > limit) && (
        <Button
          className="m-0 min-h-0 w-fit min-w-0 p-0 text-base font-medium"
          color="primary"
          onClick={() => setIsShowMore(!isShowMore)}
        >
          {isShowMore ? 'Show Less' : 'Show More'}
        </Button>
      )}
    </div>
  );
};

const SliderPreviewBox = ({
  value,
}: {
  value: string | number | JSX.Element;
}) => {
  return (
    <div className="flex flex-1 items-center rounded-[4px] border border-solid border-grey-dark px-2 py-[11px] text-sm">
      {value}
    </div>
  );
};

const RangeSlider = ({
  min,
  max,
  value,
  onChange,
  formatValue,
  getAriaLabel,
  hidePreview,
  step,
}: {
  min: number;
  max: number;
  value: number[];
  onChange: (value: number[]) => void;
  formatValue?: (value: number) => string | number | JSX.Element;
  hidePreview?: boolean;
} & Pick<SliderProps, 'min' | 'max' | 'getAriaLabel' | 'step'>) => {
  return (
    <div className="flex flex-col gap-4">
      <div className="px-1">
        <Slider
          value={value}
          onChange={(_, v) => onChange(v as typeof value)}
          getAriaLabel={getAriaLabel}
          min={min}
          max={max}
          step={step}
        />
      </div>
      {!hidePreview && (
        <div className="flex gap-3">
          <SliderPreviewBox
            value={formatValue ? formatValue(value[0]) : value[0]}
          />
          <SliderPreviewBox
            value={formatValue ? formatValue(value[1]) : value[1]}
          />
        </div>
      )}
    </div>
  );
};

export const FilterDrawer = ({
  appliedFiltersCount: appliedCount,
  total,
  open,
  onClose,
  items,
  clearFiltersHref,
  onClickClearFilters,
}: {
  appliedFiltersCount: number;
  total: number;
  open: boolean;
  onClose: () => void;
  items: ReactElement<ComponentProps<typeof FilterDrawerItem>>[];
} & (
  | {
      clearFiltersHref?: undefined;
      onClickClearFilters: () => void;
    }
  | {
      clearFiltersHref: string;
      onClickClearFilters?: undefined;
    }
)) => {
  return (
    <Drawer
      open={open}
      onClose={onClose}
      PaperProps={{
        className: 'w-full md:w-[340px]',
      }}
    >
      <div className="toolbar md:hidden" />
      <div className="flex h-full flex-col justify-between pb-0 ">
        <div className="space-y-6">
          <div className="flex items-center gap-3 px-6 pt-6">
            <Typography className="text-2xl font-semibold">
              All Filters
            </Typography>
            <div
              className={`flex h-6 w-6 items-center justify-center rounded-full ${
                appliedCount ? 'bg-primary-main' : 'bg-grey-dark'
              } text-xs font-semibold text-white`}
            >
              {appliedCount || 0}
            </div>
          </div>

          <Accordion type="multiple" className="space-y-6 pb-6">
            {items}
          </Accordion>
        </div>

        <div className="sticky bottom-0 flex flex-col gap-4 bg-white px-6 py-6 pt-2">
          <ContainedButton size="large" className="h-12" onClick={onClose}>
            Show {total} Results
          </ContainedButton>

          <ConditionalWrapper
            wrapper={(c) => (
              <Link passHref href={clearFiltersHref || ''} legacyBehavior>
                {c}
              </Link>
            )}
            condition={!!clearFiltersHref}
          >
            <Button className="min-h-0 p-0" onClick={onClickClearFilters}>
              Clear All Filters
            </Button>
          </ConditionalWrapper>
        </div>
      </div>
    </Drawer>
  );
};

FilterDrawer.Item = FilterDrawerItem;
FilterDrawer.RefinementList = RefinementList;
FilterDrawer.Checkbox = Checkbox;
FilterDrawer.RangeSlider = RangeSlider;
