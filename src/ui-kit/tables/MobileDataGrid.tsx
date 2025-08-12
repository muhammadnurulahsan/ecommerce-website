import {
  TableOptions,
  flexRender,
  getCoreRowModel,
  getExpandedRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  useReactTable,
} from '@tanstack/react-table';
import { DropdownPagination } from '../pagination';
import { DataGridProps, getRowId } from './DataGrid';
import { cx } from 'cva';
import { DataGridSelectionPanel } from './DataGridSelectionPanel';
import { IconButton } from '../buttons';
import { CaretDown } from '@phosphor-icons/react/dist/ssr';
import { filterFns } from './filterFns';
import { MobileDataGridCheckbox } from './MobileDataGridCheckbox';
import { MobileDataGridRadio } from './MobileDataGridRadio';

export type MobileDataGridProps<T> = DataGridProps<T> & {
  columnNumber?: number;
  columnsSpaceBetween?: boolean;
  mobileVariant?: 'default' | 'bordered';
  mobileDensity?: 'default' | 'compact';
  mobileCellDirection?: 'row' | 'column';

  borderTopTransparent?: boolean;
};

const MobileDataGrid = <T,>({
  rowSelection,
  hideSelectionPanel,
  selectionPanelActions,
  hideColumnSelector,
  hideFooter,
  hideToolbar,
  checkboxSelection,
  getDetailPanelContent,
  globalFilter,
  columnNumber,
  columnFilters,
  mobileVariant = 'default',
  mobileDensity = 'default',
  mobileCellDirection = 'column',
  filterFns: _filterFns,
  borderTopTransparent,

  ...props
}: MobileDataGridProps<T>) => {
  const options: TableOptions<T> = {
    getCoreRowModel: getCoreRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getExpandedRowModel: getExpandedRowModel(),
    getRowId,
    getRowCanExpand: getDetailPanelContent ? () => true : undefined, //  https://github.com/TanStack/table/issues/4940#issuecomment-1618343248

    state: {
      rowSelection, // undefined will cause it to break
      globalFilter,
      columnFilters,
    },
    filterFns: {
      ...filterFns,
      ..._filterFns,
    },
    ...props,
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

  const table = useReactTable<T>(options);

  const headers = table.getLeafHeaders();
  const tableState = table.getState();
  const columnsSpaceBetween = props.columnsSpaceBetween ?? false;
  const isEmpty = !props.data.length;
  const showExpander = Boolean(getDetailPanelContent);

  return (
    <div className="flex flex-col">
      {!hideToolbar && props.slots?.toolbar && (
        <props.slots.toolbar
          table={table}
          hideColumnSelector={hideColumnSelector}
          hideBorder={mobileVariant === 'bordered'}
        />
      )}
      <div
        className={cx(
          'flex w-full flex-col border-t border-solid border-grey-main',
          mobileVariant === 'bordered' &&
            'gap-4 md:gap-2.5 md:border-transparent',
          borderTopTransparent && 'border-t-0',
        )}
      >
        {isEmpty && (
          <div className="flex w-full items-center justify-center">No Rows</div>
        )}
        {table.getRowModel().rows.map((row) => {
          const isExpanded = row.getIsExpanded();
          const visibleCells = row.getVisibleCells();

          return (
            <div
              key={row.id}
              className={cx(
                mobileVariant === 'bordered'
                  ? 'px-3 md:px-6'
                  : `border-b border-solid border-grey-main`,
              )}
            >
              <div
                className={cx(
                  `grid rounded md:px-1`,
                  columnsSpaceBetween && 'justify-between',
                  mobileVariant === 'bordered' &&
                    'border border-solid border-grey-main',
                )}
                style={{
                  ...(columnNumber && {
                    gridTemplateColumns: `repeat(${columnNumber}, ${
                      columnsSpaceBetween ? 'auto' : '1fr'
                    })`,
                  }),
                }}
              >
                {visibleCells.map((cell, index) => {
                  const header = headers[index % headers.length];
                  const colSpan =
                    cell.column.columnDef.meta?.mobileColSpan || 1;

                  return (
                    <div
                      className={cx(
                        'relative flex h-full px-3', // relative is needed for some cases, don't remove
                        columnNumber === colSpan &&
                          colSpan > 1 &&
                          index === 0 &&
                          showExpander
                          ? 'py-4 pt-4'
                          : 'p-3',
                        mobileDensity === 'compact' ? 'gap-1' : 'gap-3',
                        mobileCellDirection === 'row'
                          ? 'flex-row items-center'
                          : 'flex-col',
                        isExpanded && index === 0 && 'bg-grey-light',
                      )}
                      key={cell.id}
                      style={{
                        gridColumnStart: `span ${colSpan}`,
                      }}
                    >
                      {header.isPlaceholder ? null : (
                        <div
                          className={cx(
                            `text-sm/none font-medium text-text-secondary`,
                            header.column.columnDef.meta?.mobileHideLabel &&
                              'sr-only',
                            header.column.columnDef.meta?.mobileHeaderClassName,
                          )}
                        >
                          {flexRender(
                            header.column.columnDef.header,
                            header.getContext(),
                          )}
                        </div>
                      )}
                      <div
                        className={cx(
                          'flex flex-1 items-center break-all text-sm/none font-normal text-text-primary',
                          cell.column.columnDef.meta?.mobileCellClassName,
                        )}
                      >
                        {index === 0 && checkboxSelection && (
                          <>
                            <div className="mr-4">
                              {props.enableMultiRowSelection === false ? (
                                <MobileDataGridRadio row={row} />
                              ) : (
                                <MobileDataGridCheckbox row={row} />
                              )}
                            </div>
                          </>
                        )}
                        {index === 0 && showExpander && (
                          <IconButton
                            onClick={row.getToggleExpandedHandler()}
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
                              <CaretDown size={16} />
                            </span>
                          </IconButton>
                        )}
                        {flexRender(
                          cell.column.columnDef.cell,
                          cell.getContext(),
                        )}
                      </div>
                    </div>
                  );
                })}

                {isExpanded && getDetailPanelContent && (
                  <div
                    style={{
                      gridColumnStart: `span ${columnNumber || 1}`,
                    }}
                    className="px-3 pb-5 pt-6"
                  >
                    <div className="border border-grey-main">
                      {getDetailPanelContent({ row })}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!hideFooter && (
        <div className="sm:px-3 md:px-6">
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
      )}

      {!hideSelectionPanel && (
        <DataGridSelectionPanel actions={selectionPanelActions} table={table} />
      )}
    </div>
  );
};

export default MobileDataGrid;
