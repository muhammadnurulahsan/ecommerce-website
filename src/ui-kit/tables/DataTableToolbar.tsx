import { useCallback, useEffect, useMemo, useState } from 'react';
import { ButtonBase, OutlinedButton } from '../buttons';
import { FormCheckbox, SearchInput } from '../inputs';
import { Divider } from '../divider';
import { Header, Table } from '@tanstack/react-table';
import { ButtonType } from '../buttons/Button';
import { Popper } from '../tooltips';
import usePopper from '@/hooks/usePopper';
import { CaretDown, CaretUp, Star } from '@phosphor-icons/react/dist/ssr';
import { cx } from 'cva';
import { FilterDrawer } from '../drawers';
import { Typography } from '../typography';
import { useDebounce } from '@/hooks/useDebounce';

export interface DataGridToolbarProps<T> {
  table: Table<T>;
  hideColumnSelector?: boolean;
  hideBorder?: boolean;
}

const Button = ({
  children,
  isOpen,
  className,
  ...props
}: Pick<
  ButtonType,
  'onClick' | 'children' | 'startIcon' | 'endIcon' | 'className'
> & {
  isOpen?: boolean;
}) => {
  return (
    <OutlinedButton
      className={cx(
        'flex items-center border px-4 py-2.5 text-base/none',

        isOpen ? 'border-primary-main' : 'border-grey-main',
        className,
      )}
      color="inherit"
      {...props}
    >
      {children}
    </OutlinedButton>
  );
};

const ColumnSelectorButton = <T,>({
  table,
}: Pick<DataGridToolbarProps<T>, 'table'>) => {
  const {
    buttonAria,
    popperAria,
    open,
    handleClickAway,
    handleClick,
    anchorEl,
  } = usePopper('column-selector-popper');
  const columns = table.getAllLeafColumns();
  return (
    <>
      <Button
        onClick={handleClick}
        {...buttonAria}
        isOpen={open}
        endIcon={
          open ? (
            <CaretUp className="text-primary-main" size={18} />
          ) : (
            <CaretDown className="text-text-secondary" size={18} />
          )
        }
      >
        Columns
      </Button>
      <Popper
        anchorEl={anchorEl}
        open={open}
        {...popperAria}
        onClickAway={handleClickAway}
        placement="bottom-start"
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 5],
            },
          },
        ]}
        slotProps={{
          root: {
            className: 'z-50',
          },
          paper: {
            className:
              'w-40 rounded-sm shadow-none border border-solid border-grey-main px-4 py-3',
          },
        }}
      >
        <div className="space-y-4">
          {columns.map((column) => {
            const header = column.columnDef.header;
            if (typeof header !== 'string') return null;

            return (
              <div key={column.id} className="flex gap-2">
                <FormCheckbox
                  label={header}
                  checked={column.getIsVisible()}
                  onChange={(e) => {
                    // console.log(e.target.checked);
                    // console.log(e.target.value);
                    column.getToggleVisibilityHandler()(e);
                  }}
                />
              </div>
            );
          })}
        </div>
      </Popper>
    </>
  );
};

const GlobalFilter = <T,>({
  table,
}: Pick<DataGridToolbarProps<T>, 'table'>) => {
  const [searchValue, setSearchValue] = useState<string>('');

  return (
    <SearchInput
      // value={searchValue}
      className="h-10 w-full"
      label="Search"
      placeholder="Search"
      onDebounceChange={table.setGlobalFilter} // this is the only way to avoid infinite re-rendering
      value={searchValue}
      onChange={(e) => {
        setSearchValue(e.target.value);
      }}
      hideSearchButton
    />
  );
};

const FilterItemContentText = <T,>({
  header: h,
}: {
  header: Header<T, unknown>;
}) => {
  const filterValue = h.column.getFilterValue() as string;
  const [value, setValue] = useState(filterValue || '');

  const onDebounceChange = useCallback(
    (v: string) => {
      h.column.setFilterValue(v);
    },
    [h.column],
  );

  useEffect(() => {
    setValue(filterValue || '');
  }, [filterValue]);

  return (
    <SearchInput
      value={value}
      onChange={(e) => {
        setValue(e.target.value);
      }}
      onDebounceChange={onDebounceChange}
      label="Search"
      placeholder="Search"
      hideSearchButton
    />
  );
};

const FilterItemContentRating = <T,>({
  header: h,
}: {
  header: Header<T, unknown>;
}) => {
  const value = h.column.getFilterValue() as number;
  return (
    <div className="flex items-center gap-3">
      {new Array(5).fill(undefined).map((_, i) => {
        const actualValue = i + 1;
        const isSelected = actualValue === value;
        return (
          <ButtonBase
            onClick={() => {
              if (isSelected) {
                return h.column.setFilterValue(undefined);
              }
              h.column.setFilterValue(actualValue);
            }}
            key={i}
            className={`flex items-center justify-center gap-1 rounded border border-solid px-2.5 py-3 ${
              isSelected ? 'border-primary-main' : 'border-text-secondary'
            }`}
          >
            <Star size={12} weight="fill" className="text-warning-main" />
            <Typography className="text-base/none font-medium">
              {actualValue}
            </Typography>
          </ButtonBase>
        );
      })}
    </div>
  );
};

const FilterItemContentRangeSlider = <T,>({
  header: h,
}: {
  header: Header<T, unknown>;
}) => {
  const filterValue = h.column.getFilterValue() as number[];
  const min = h.column.columnDef.meta?.filterRangeSliderProps?.min ?? 0;
  const max = h.column.columnDef.meta?.filterRangeSliderProps?.max ?? 100;
  const defaultValue = useMemo(() => [min, max], [max, min]);
  const [value, setValue] = useState(filterValue || defaultValue);
  const debouncedValue = useDebounce(value, 500);

  useEffect(() => {
    if (debouncedValue) {
      h.column.setFilterValue(debouncedValue);
    }
  }, [debouncedValue, h.column]);

  useEffect(() => {
    setValue(filterValue || defaultValue);
  }, [defaultValue, filterValue, max, min]);

  return (
    <FilterDrawer.RangeSlider
      {...h.column.columnDef.meta?.filterRangeSliderProps}
      min={min}
      max={max}
      value={value}
      onChange={(v) => {
        setValue(v);
      }}
    />
  );
};

const FilterItemMultiUniqueCheckbox = <T,>({
  header: h,
}: {
  header: Header<T, unknown>;
}) => {
  const filterValue = h.column.getFilterValue() as string | boolean | number;

  return (
    <div className="flex flex-col gap-4">
      {h.column.columnDef.meta?.filterMultiUniqueCheckboxProps?.options.map(
        (o) => (
          <FilterDrawer.Checkbox
            key={o.value?.toString()}
            title={o.label}
            checked={filterValue === o.value}
            count={null}
            multiple={false}
            highlight={''}
            onChange={(e) => {
              h.column.setFilterValue(e.target.checked ? o.value : undefined);
            }}
          />
        ),
      )}
    </div>
  );
};

const FilterItemContent = <T,>({
  header: h, // table,
}: { header: Header<T, unknown> } & Pick<DataGridToolbarProps<T>, 'table'>) => {
  // const uniqueValues = h.column.getFacetedUniqueValues();
  const variant = h.column.columnDef.meta?.filterVariant || 'text';

  if (variant === 'text') {
    return <FilterItemContentText header={h} />;
  }

  if (variant === 'rating') {
    return <FilterItemContentRating header={h} />;
  }

  if (variant === 'range-slider') {
    return <FilterItemContentRangeSlider header={h} />;
  }

  if (variant === 'multi-unique-checkbox') {
    return <FilterItemMultiUniqueCheckbox header={h} />;
  }
};

const FiltersButton = <T,>({
  table,
}: Pick<DataGridToolbarProps<T>, 'table'>) => {
  const [open, setOpen] = useState(false);

  const columnFilters = table.getState().columnFilters;
  const filteredResults = table.getFilteredRowModel().rows.length;
  const headerGroups = table.getHeaderGroups();
  const filterHeaders = useMemo(
    () =>
      headerGroups
        .map((h) => h.headers)
        .flat()
        .filter((h) => h.column.getCanFilter()),
    [headerGroups],
  );

  const appliedCount = useMemo(() => {
    return columnFilters.filter((filter) => filter.value).length;
  }, [columnFilters]);

  return (
    <>
      <FilterDrawer
        open={open}
        onClose={() => setOpen(false)}
        appliedFiltersCount={appliedCount}
        total={filteredResults}
        items={filterHeaders.map((h, i) => {
          return (
            <FilterDrawer.Item
              title={h.column.columnDef.header?.toString() || ''}
              key={h.id}
              value={h.column.id}
              content={<FilterItemContent header={h} table={table} />}
              hideDivider={i === filterHeaders.length - 1}
            />
          );
        })}
        onClickClearFilters={() => {
          table.resetColumnFilters(true);
        }}
      />

      <Button className="gap-0.5" onClick={() => setOpen(true)}>
        <span>Filters</span>
        <Divider orientation="vertical" flexItem className="mx-2" />
        <span>{appliedCount}</span>
      </Button>
    </>
  );
};

export const DataTableToolbar = <T,>({
  table,
  hideColumnSelector,
}: DataGridToolbarProps<T>) => {
  return (
    <div
      className={`grid grid-cols-2 items-center gap-4 p-6 px-3 md:flex md:px-6`}
    >
      <FiltersButton table={table} />
      {!hideColumnSelector && <ColumnSelectorButton table={table} />}
      <div
        className={`flex-1 rounded md:flex-[2] ${
          hideColumnSelector ? '' : 'col-span-2'
        }`}
      >
        <GlobalFilter table={table} />
      </div>
    </div>
  );
};
