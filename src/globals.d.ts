import '@tanstack/react-table';
import { FilterFn } from '@tanstack/react-table';
import { filterFns } from './ui-kit/tables/filterFns';
import { ComponentPropsWithoutRef } from 'react';
import { FilterDrawer } from './ui-kit/drawers';
import 'yup';
import { InferType } from 'yup';

declare module '@tanstack/table-core' {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  interface ColumnMeta<TData extends RowData, TValue> {
    headerAlign?: 'left' | 'center' | 'right';
    description?: string;
    align?: 'left' | 'center' | 'right';
    mobileColSpan?: number;
    mobileHideLabel?: boolean;
    mobileHeaderClassName?: string;
    mobileCellClassName?: string;
    flex?: number;
    filterVariant?:
      | 'text'
      | 'rating'
      | 'multi-unique-checkbox'
      | 'range-slider';

    filterRangeSliderProps?: Partial<
      ComponentPropsWithoutRef<(typeof FilterDrawer)['RangeSlider']>
    >;

    filterMultiUniqueCheckboxProps?: {
      options: {
        label: string;
        value: string | boolean | number;
      }[];
    };
    filterCheckboxProps?: {
      label: string;
    };
  }
  // eslint-disable-next-line @typescript-eslint/no-empty-interface
  interface FilterFns
    extends Record<keyof typeof filterFns, FilterFn<unknown>> {}
}

declare module 'yup' {
  interface ArraySchema<
    TIn extends ArrayType,
    TContext,
    TDefault = undefined,
    TFlags extends yup.Flags = '',
  > extends InferType<TIn> {
    uniqueProperty(
      propertyPath: string,
      message?: string | ((params: unknown) => string),
    ): ArraySchema<TIn, TContext, TDefault, TFlags>;

    atLeastOneProperty(
      propertyPath: string,
      message?: string,
    ): ArraySchema<TIn, TContext, TDefault, TFlags>;
  }
}
