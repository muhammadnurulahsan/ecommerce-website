/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  rankItem,
  rankings,
  type RankingInfo,
} from '@tanstack/match-sorter-utils';
import {
  FilterFn,
  filterFns as originalFilterFns,
} from '@tanstack/react-table';

const fuzzy: FilterFn<any> = (
  row,
  columnId: string,
  filterValue: string | number,
  addMeta: (item: RankingInfo) => void,
) => {
  const itemRank = rankItem(row.getValue(columnId), filterValue as string, {
    threshold: rankings.MATCHES,
  });
  addMeta(itemRank);
  return itemRank.passed;
};

fuzzy.autoRemove = (val: any) => !val;

const contains: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
) =>
  row
    .getValue<string | number>(id)
    .toString()
    .toLowerCase()
    .trim()
    .includes(filterValue.toString().toLowerCase().trim());

contains.autoRemove = (val: any) => !val;

const startsWith: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
) =>
  row
    .getValue<string | number>(id)
    .toString()
    .toLowerCase()
    .trim()
    .startsWith(filterValue.toString().toLowerCase().trim());

startsWith.autoRemove = (val: any) => !val;

const endsWith: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
) =>
  row
    .getValue<string | number>(id)
    .toString()
    .toLowerCase()
    .trim()
    .endsWith(filterValue.toString().toLowerCase().trim());

endsWith.autoRemove = (val: any) => !val;

const equals: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number | null,
) =>
  filterValue === null
    ? true
    : row.getValue<string | number>(id).toString().toLowerCase().trim() ===
      filterValue.toString().toLowerCase().trim();

equals.autoRemove = (val: any) => !val;

const notEquals: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
) =>
  row.getValue<string | number>(id).toString().toLowerCase().trim() !==
  filterValue.toString().toLowerCase().trim();

notEquals.autoRemove = (val: any) => !val;

const greaterThan: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number | null,
) =>
  filterValue === null
    ? true
    : !isNaN(+filterValue) && !isNaN(+row.getValue<string | number>(id))
    ? +row.getValue<string | number>(id) > +filterValue
    : row.getValue<string | number>(id).toString().toLowerCase().trim() >
      filterValue.toString().toLowerCase().trim();

greaterThan.autoRemove = (val: any) => !val;

const greaterThanOrEqualTo: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
  addMeta,
) =>
  equals(row, id, filterValue, addMeta) ||
  greaterThan(row, id, filterValue, addMeta);

greaterThanOrEqualTo.autoRemove = (val: any) => !val;

const lessThan: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number | null,
) =>
  filterValue === null
    ? true
    : !isNaN(+filterValue) && !isNaN(+row.getValue<string | number>(id))
    ? +row.getValue<string | number>(id) < +filterValue
    : row.getValue<string | number>(id).toString().toLowerCase().trim() <
      filterValue.toString().toLowerCase().trim();

lessThan.autoRemove = (val: any) => !val;

const lessThanOrEqualTo: FilterFn<any> = (
  row,
  id: string,
  filterValue: string | number,
  addMeta,
) =>
  equals(row, id, filterValue, addMeta) ||
  lessThan(row, id, filterValue, addMeta);

lessThanOrEqualTo.autoRemove = (val: any) => !val;

const between: FilterFn<any> = (
  row,
  id: string,
  filterValues: [string | number, string | number],
  addMeta,
) =>
  ((['', undefined] as any[]).includes(filterValues[0]) ||
    greaterThan(row, id, filterValues[0], addMeta)) &&
  ((!isNaN(+filterValues[0]) &&
    !isNaN(+filterValues[1]) &&
    +filterValues[0] > +filterValues[1]) ||
    (['', undefined] as any[]).includes(filterValues[1]) ||
    lessThan(row, id, filterValues[1], addMeta));

between.autoRemove = (val: any) => !val;

const betweenInclusive: FilterFn<any> = (
  row,
  id: string,
  filterValues: [string | number, string | number],
  addMeta,
) =>
  ((['', undefined] as any[]).includes(filterValues[0]) ||
    greaterThanOrEqualTo(row, id, filterValues[0], addMeta)) &&
  ((!isNaN(+filterValues[0]) &&
    !isNaN(+filterValues[1]) &&
    +filterValues[0] > +filterValues[1]) ||
    (['', undefined] as any[]).includes(filterValues[1]) ||
    lessThanOrEqualTo(row, id, filterValues[1], addMeta));

betweenInclusive.autoRemove = (val: any) => !val;

const empty: FilterFn<any> = (
  row,
  id: string,
  // _filterValue: string | number,
) => !row.getValue<string | number>(id).toString().trim();

empty.autoRemove = (val: any) => !val;

const notEmpty: FilterFn<any> = (
  row,
  id: string,
  // _filterValue: string | number,
) => !!row.getValue<string | number>(id).toString().trim();

notEmpty.autoRemove = (val: any) => !val;

export const filterFns = {
  ...originalFilterFns,
  between,
  betweenInclusive,
  contains,
  empty,
  endsWith,
  equals,
  fuzzy,
  greaterThan,
  greaterThanOrEqualTo,
  lessThan,
  lessThanOrEqualTo,
  notEmpty,
  notEquals,
  startsWith,
};
