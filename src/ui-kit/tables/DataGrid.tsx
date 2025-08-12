/* eslint-disable @typescript-eslint/no-explicit-any */
import { ArrowUp, CaretDown } from '@phosphor-icons/react/dist/ssr';
import {
  TableOptions,
  flexRender,
  useReactTable,
  Header,
  getCoreRowModel,
  getSortedRowModel,
  getPaginationRowModel,
  getFilteredRowModel,
  Table,
  ColumnDef,
  RowSelectionState,
  defaultColumnSizing,
  Row,
  getExpandedRowModel,
  TableState,
  OnChangeFn,
} from '@tanstack/react-table';
import { FormCheckbox } from '../inputs';
import {
  Fragment,
  JSXElementConstructor,
  RefObject,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import { cx } from 'cva';
import { DropdownPagination } from '../pagination';
import { IconButton } from '../buttons/IconButton';
import { ButtonType } from '../buttons/Button';
import { DataGridSelectionPanel } from './DataGridSelectionPanel';
import useScrollbarWidth from '@/hooks/useScrollbarWidth';
import { filterFns } from './filterFns';

// TODO: HANDLE DESCRIPTION IN META

export interface DataGridProps<T>
  extends Omit<
      TableOptions<T>,
      | 'getCoreRowModel'
      | 'state'
      | 'onRowSelectionChange'
      | 'getSortedRowModel'
      | 'filterFns'
    >,
    Partial<Pick<TableOptions<T>, 'filterFns'>> {
  getRowHeight?: () => 'auto' | number;
  loading?: boolean;

  checkboxSelection?: boolean;

  rowSelection?: TableState['rowSelection'];
  onRowSelectionChange?: OnChangeFn<TableState['rowSelection']>;

  globalFilter?: TableState['globalFilter'];
  onGlobalFilterChange?: OnChangeFn<TableState['globalFilter']>;

  columnFilters?: TableState['columnFilters'];
  onColumnFiltersChange?: OnChangeFn<TableState['columnFilters']>;

  slots?: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    toolbar?: JSXElementConstructor<any>;
  };

  hideFooter?: boolean;
  hideToolbar?: boolean;

  hideSelectionPanel?: boolean;
  hideColumnSelector?: boolean;

  selectionPanelActions?: (Pick<
    ButtonType,
    'color' | 'startIcon' | 'variant'
  > & {
    text: string;
    onClick?: (rows: Row<T>[]) => void;
  })[];

  columnHeaderHeight?: number;
  getDetailPanelContent?: DataGridGetDetailPanelContent<T>;
}

export type DataGridGetDetailPanelContent<T> = (props: {
  row: Row<T>;
}) => React.ReactElement;
export type DataGridColDef<T> = ColumnDef<T>;
export type DataGridRowSelection = RowSelectionState;
export type DataGridColumnFilters = TableState['columnFilters'];

const DEFAULT_SIZE = defaultColumnSizing.size;

const Head = <T,>({
  table,
  containerRef,
  columnHeaderHeight,
  tableRef,
}: {
  table: Table<T>;
  containerRef: RefObject<HTMLElement>;
  tableRef: RefObject<HTMLElement>;
  columnHeaderHeight?: number;
}) => {
  const containerSpace =
    containerRef.current?.getBoundingClientRect().width || 0;
  const tableScrollbarWidth = useScrollbarWidth(tableRef?.current || undefined);

  return (
    <thead
      className="sticky top-0 z-[1] border-b border-t border-solid border-grey-main bg-white"
      style={{
        width: table.getCenterTotalSize(),
      }}
    >
      {table.getHeaderGroups().map((headerGroup) => {
        let sumOfAllFlex = 0;
        let usedSize = 0;

        for (const h of headerGroup.headers) {
          const flex = h.column.columnDef.meta?.flex;
          const size = h.getSize();

          usedSize += size;
          sumOfAllFlex += flex || 0;
        }

        const availableSpace =
          containerSpace - usedSize - sumOfAllFlex - tableScrollbarWidth;
        // console.log({
        //   availableSpace,
        //   sumOfAllFlex,
        //   usedSize,
        // });

        return (
          <tr key={headerGroup.id}>
            {headerGroup.headers.map((header) => {
              const flexSize =
                (availableSpace * (header?.column.columnDef.meta?.flex || 0)) /
                sumOfAllFlex;
              // console.log({
              //   flexSize,
              //   header: header.id,
              //   size: header.getSize(),
              // });
              return (
                <DataGridHeader
                  header={header}
                  key={header.id}
                  table={table}
                  flexSize={flexSize}
                  columnHeaderHeight={columnHeaderHeight}
                />
              );
            })}
          </tr>
        );
      })}
    </thead>
  );
};

const DataGridHeader = <T,>({
  header,
  table,
  flexSize,
  columnHeaderHeight = 56,
}: {
  header: Header<T, unknown>;
  table: Table<T>;
  flexSize: number;
  columnHeaderHeight?: number;
}) => {
  const [assignedFlex, setAssignedFlex] = useState(false);
  const [assignedAuto, setAssignedAuto] = useState(false);
  const thRef = useRef<HTMLTableCellElement | null>(null);
  const size = header.getSize();
  const sorted = header.column.getIsSorted();
  const headerAlign = header.column.columnDef.meta?.headerAlign || 'left';
  const resizeHandler = header.getResizeHandler();

  // This fix an issue related to after trying to resize when width is auto
  useEffect(() => {
    const autoSize = thRef.current?.getBoundingClientRect().width;

    if (autoSize && size === DEFAULT_SIZE && !assignedAuto) {
      table.setColumnSizing((prev) => {
        return {
          ...prev,
          [header.id]: autoSize,
        };
      });
      setAssignedAuto(true);
    }

    // checking for assignedAuto fixes a bug related to when assigned a custom size
    // (they get assigned the custom size but the content doesn't follow it)
    if (flexSize >= 0 && !assignedFlex && assignedAuto) {
      table.setColumnSizing((prev) => {
        return {
          ...prev,
          [header.id]: flexSize + size,
        };
      });
      setAssignedFlex(true);
    }
  }, [assignedAuto, assignedFlex, flexSize, header.id, size, table]);

  const width = size === DEFAULT_SIZE ? '1%' : size;
  const maxSize = header.column.columnDef?.maxSize;
  const minSize = header.column.columnDef?.minSize;

  return (
    <th
      className={cx([
        `relative p-0 md:[&:first-of-type>div:first-of-type]:pl-6 [&_.Table-resizer]:hover:opacity-80`,
      ])}
      colSpan={header.colSpan}
      ref={thRef}
      style={{
        width,
        maxWidth: maxSize === defaultColumnSizing.maxSize ? width : maxSize,
        minWidth: minSize === defaultColumnSizing.minSize ? width : minSize,
        // flex: header.column.columnDef.meta?.flex,
      }}
    >
      <div
        className={cx([
          'flex items-center px-2.5 [&_.Table-sortIconButton]:hover:!visible [&_.Table-sortIconButton]:hover:!w-auto',
          header.column.getCanSort() && 'cursor-pointer select-none',
          headerAlign === 'center' && '[&_.Table-sortIconButton]:hover:!block',
        ])}
        style={{
          height: `${columnHeaderHeight}px`,
        }}
        onClick={header.column.getToggleSortingHandler()}
      >
        <div
          className={cx([
            `flex h-full flex-1 items-center overflow-hidden`,
            [
              headerAlign === 'left' && 'justify-start',
              headerAlign === 'center' && 'justify-center',
              headerAlign === 'right' && 'flex-row-reverse text-right',
            ],
          ])}
        >
          <div className="overflow-hidden overflow-ellipsis whitespace-nowrap text-sm font-normal text-text-secondary">
            {header.isPlaceholder
              ? null
              : flexRender(header.column.columnDef.header, header.getContext())}
          </div>
          {header.column.getCanSort() && (
            <div
              className={cx(
                'Table-sortIconButton',
                sorted === false && headerAlign === 'left' && 'invisible',
                sorted === false && headerAlign === 'center' && 'hidden',
              )}
              title="Sort"
            >
              <IconButton
                className={`select-none text-primary-main`}
                size="small"
              >
                <ArrowUp
                  className={`${sorted === 'desc' ? 'rotate-180' : ''} ${
                    sorted === false ? 'opacity-50' : ''
                  }`}
                  size={18}
                />
              </IconButton>
            </div>
          )}
        </div>
      </div>
      {header.column.getCanResize() && (
        <div
          onMouseDown={resizeHandler}
          onTouchStart={resizeHandler}
          className={`Table-resizer absolute right-0 top-0 z-[1] flex h-full w-2.5 cursor-col-resize touch-none select-none items-center justify-center hover:!opacity-80 group-hover:opacity-50 ${
            header.column.getIsResizing() ? 'opacity-80' : 'opacity-0'
          }`}
        >
          <div className="h-4 w-0.5 bg-grey-dark"></div>
        </div>
      )}
    </th>
  );
};

const DataGridFooter = <T,>({ table }: { table: Table<T> }) => {
  const tableState = table.getState();

  return (
    <div className="px-6">
      <DropdownPagination
        total={table.getFilteredRowModel().rows.length}
        page={tableState.pagination.pageIndex + 1}
        perPage={tableState.pagination.pageSize}
        onPageChange={(page) => table.setPageIndex(page - 1)}
        onPerPageChange={(perPage) => {
          table.setPageSize(perPage);
        }}
        perPageOptions={[10, 25, 50]}
      />
    </div>
  );
};

const emptyArray: any[] = [];

export const getRowId: Required<TableOptions<any>>['getRowId'] = (
  row,
  index,
  parent,
) => {
  // row.id is required so it can be used for row selection
  const myRow = row as NonNullable<any & { id?: number | string }>;

  if (myRow?.id) return myRow?.id?.toString();
  return `${parent ? [parent.id, index].join('.') : index}`;
};

export const DATAGRID_CHECKBOX_ID = 'select';

export const DataGrid = <T,>({
  rowSelection,
  selectionPanelActions,
  hideSelectionPanel,
  hideFooter,
  hideToolbar,
  hideColumnSelector,
  checkboxSelection,
  columns: _columns,
  getDetailPanelContent,
  columnHeaderHeight,
  columnFilters,
  globalFilter,
  filterFns: _filterFns,
  ...props
}: DataGridProps<T>) => {
  const [ready, setReady] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const tableRef = useRef<HTMLTableElement>(null);

  const columns = useMemo(() => {
    let copy = _columns || [];

    if (checkboxSelection) {
      copy = [
        {
          id: DATAGRID_CHECKBOX_ID,
          header: ({ table }) => {
            const isAllSelected = table.getIsAllRowsSelected();
            return (
              <FormCheckbox
                checked={isAllSelected}
                indeterminate={!isAllSelected && table.getIsSomeRowsSelected()}
                onChange={table.getToggleAllRowsSelectedHandler()}
                inputProps={{
                  'aria-label': 'Select all rows',
                }}
              />
            );
          },
          cell: ({ row }) => {
            const selected = row.getIsSelected();

            return (
              <FormCheckbox
                checked={selected}
                indeterminate={!selected && row.getIsSomeSelected()}
                onChange={row.getToggleSelectedHandler()}
                disabled={!row.getCanSelect()}
                inputProps={{
                  'aria-label': `Select row ${row.id}`,
                }}
              />
            );
          },
          size: 60,
        },

        ...copy,
      ];
    }

    return copy;
  }, [_columns, checkboxSelection]);

  const options: TableOptions<T> = {
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),

    columnResizeMode: 'onChange',
    getRowId,
    getRowCanExpand: getDetailPanelContent ? () => true : undefined, //  https://github.com/TanStack/table/issues/4940#issuecomment-1618343248
    state: {
      globalFilter,
      rowSelection,
      columnFilters,
    },
    filterFns: {
      ...filterFns,
      ..._filterFns,
    },
    ...props,
    data: props.data || emptyArray, // This fixes an issue when resizing, causing infinite loop - https://github.com/TanStack/table/issues/4240
    columns,
  };

  // we delete them so the useReactTable will own their own state
  if (!options.state?.columnFilters) {
    delete options.state?.columnFilters;
  }
  if (!options.state?.globalFilter) {
    delete options.state?.globalFilter;
  }
  if (!options.state?.rowSelection) {
    delete options.state?.rowSelection;
  }

  const table = useReactTable(options);

  useEffect(() => {
    setReady(true);
  }, []);

  if (!ready) return null;

  const rowModel = table.getRowModel();
  const isEmpty = !props.data?.length;
  const hasNoResults = !rowModel.rows.length && !isEmpty;
  const showToolbar = Boolean(!hideToolbar && props.slots?.toolbar);
  const showExpander = Boolean(getDetailPanelContent);

  return (
    <div
      className={`grid h-full ${
        showToolbar
          ? 'grid-rows-[min-content_1fr_min-content]'
          : 'grid-rows-[1fr_min-content]'
      } `}
    >
      {showToolbar && props?.slots?.toolbar && (
        <props.slots.toolbar
          table={table}
          hideColumnSelector={hideColumnSelector}
        />
      )}

      <div className="relative flex-1 overflow-auto" ref={containerRef}>
        <table
          className="w-full border-collapse"
          style={{
            width:
              isEmpty || hasNoResults ? '100%' : table.getCenterTotalSize(),
          }}
          ref={tableRef}
        >
          <Head
            table={table}
            containerRef={containerRef}
            tableRef={tableRef}
            columnHeaderHeight={columnHeaderHeight}
          />
          <tbody className="relative">
            {Boolean(isEmpty || props?.loading || hasNoResults) && (
              <tr
                className={cx(
                  'sticky left-1/2 top-0 inline-flex w-full -translate-x-1/2 justify-center whitespace-nowrap',
                )}
              >
                <td className="py-8">
                  {props?.loading && 'Loading...'}
                  {isEmpty && 'No Rows'}

                  {hasNoResults && 'No Results'}
                </td>
              </tr>
            )}

            {rowModel.rows.map((row) => {
              let rowHeight = '64px';

              if (props.getRowHeight) {
                const newRowHeight = props.getRowHeight();
                if (newRowHeight === 'auto') rowHeight = newRowHeight;
                else rowHeight = `${newRowHeight}px`;
              }

              const isSelectable = row.getCanSelect();
              const isSelected = row.getIsSelected();
              const isDynamicHeight = rowHeight === 'auto';
              const isExpanded = row.getIsExpanded();
              const visibleCells = row.getVisibleCells();

              return (
                <Fragment key={row.id}>
                  <tr
                    onClick={() => isSelectable && row.toggleSelected()}
                    className={cx(
                      'border-b border-solid border-grey-main',
                      isSelected
                        ? 'bg-primary-main/10 hover:bg-primary-main/[.15]'
                        : 'hover:bg-grey-light',
                      isExpanded && 'bg-grey-light',
                    )}
                  >
                    {visibleCells.map((cell, index) => {
                      const align = cell.column.columnDef.meta?.align || 'left';
                      const size = cell.column.getSize();
                      const width = size === DEFAULT_SIZE ? 'auto' : size;
                      const minSize = cell.column.columnDef?.minSize;
                      const maxSize = cell.column.columnDef?.maxSize;

                      return (
                        <td
                          key={cell.id}
                          style={{
                            width,

                            maxWidth:
                              maxSize === defaultColumnSizing.maxSize
                                ? width
                                : maxSize,
                            minWidth:
                              minSize === defaultColumnSizing.minSize
                                ? width
                                : minSize,
                          }}
                          className={cx([
                            'text-ellipsis md:[&:first-of-type>div:first-of-type]:pl-6',
                            'focus:outline focus:outline-1 focus:-outline-offset-1 focus:outline-primary-main',
                            'focus-within:outline focus-within:outline-1 focus-within:-outline-offset-1 focus-within:outline-primary-main/50',
                            isDynamicHeight
                              ? 'py-3'
                              : 'overflow-hidden whitespace-nowrap',
                          ])}
                          tabIndex={-1} // tabIndex=-1 is required so it allows to show focus: styles but omitting the tab navigation
                        >
                          <div
                            className={cx(
                              'flex items-center px-3 text-sm/none font-medium md:px-2.5',
                              [
                                align === 'left' && 'justify-start',
                                align === 'center' && 'justify-center',
                                align === 'right' && 'justify-end',
                              ],
                            )}
                            style={{
                              minHeight: rowHeight,
                              maxHeight:
                                rowHeight === 'auto' ? 'none' : rowHeight,
                            }}
                          >
                            {showExpander && index === 0 && (
                              <IconButton
                                onClick={(e) => {
                                  e.preventDefault();
                                  e.stopPropagation();
                                  row.getToggleExpandedHandler()();
                                }}
                                size="small"
                                className="mr-3"
                              >
                                <span
                                  className={`transition-transform duration-300 ${
                                    isExpanded
                                      ? 'rotate-180 text-primary-main'
                                      : 'text-grey-dark'
                                  }`}
                                >
                                  <CaretDown size={14} />
                                </span>
                              </IconButton>
                            )}
                            <div>
                              {flexRender(
                                cell.column.columnDef.cell,
                                cell.getContext(),
                              )}
                            </div>
                          </div>
                        </td>
                      );
                    })}
                  </tr>
                  {isExpanded && getDetailPanelContent && (
                    <tr>
                      <td colSpan={visibleCells.length} className="p-6">
                        <div className="border border-grey-main md:rounded">
                          {getDetailPanelContent?.({ row })}
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              );
            })}
          </tbody>
        </table>
      </div>
      {!hideFooter && <DataGridFooter table={table} />}

      {!hideSelectionPanel && (
        <DataGridSelectionPanel table={table} actions={selectionPanelActions} />
      )}
    </div>
  );
};
