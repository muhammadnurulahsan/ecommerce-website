import { createPortal } from 'react-dom';
import { CustomContainer } from '../containers';
import { Typography } from '../typography';
import { Table, Row } from '@tanstack/react-table';
import { Button } from '../buttons';
import { ButtonType } from '../buttons/Button';
import { cx } from 'cva';

export type RowSelectionAction<T> = Pick<
  ButtonType,
  'color' | 'startIcon' | 'variant'
> & {
  text: string;
  onClick?: (rows: Row<T>[]) => void;
};

const CancelButton = <T,>({
  table,
  mobile,
}: {
  table: Table<T>;
  mobile: boolean;
}) => {
  return (
    <Button
      color="inherit"
      className={`px-3 text-xs/none ${
        mobile ? 'min-h-0 py-0 md:hidden' : 'hidden py-1.5 md:flex '
      }`}
      onClick={() => {
        table.resetRowSelection(true);
      }}
    >
      Cancel
    </Button>
  );
};

export const DataGridSelectionPanel = <T,>({
  table,
  actions,
}: {
  table: Table<T>;
  actions?: RowSelectionAction<T>[];
}) => {
  const selectedRows = table.getSelectedRowModel().rows;
  if (!selectedRows?.length) return null;

  return (
    <>
      {createPortal(
        <div className="pointer-events-none fixed bottom-0 z-10 w-full md:bottom-4">
          <CustomContainer>
            <div className="pointer-events-auto flex flex-col justify-between gap-3 rounded-sm bg-primary-main p-3 text-white md:flex-row md:px-9 md:py-3">
              <div className="flex items-center justify-between">
                <Typography className="text-sm font-semibold text-white">
                  {selectedRows?.length} selected
                </Typography>
                <CancelButton mobile table={table} />
              </div>

              <div
                className={cx(
                  'items-center gap-3',
                  actions?.length &&
                    actions?.length > 1 &&
                    'grid grid-cols-2 md:flex',
                )}
              >
                {actions?.map(
                  ({ text, color, variant, onClick, ...props }, i) => {
                    const shouldExtend =
                      i === actions.length - 1 && actions.length % 2 === 1;

                    return (
                      <Button
                        key={text}
                        color={color || 'inherit'}
                        variant={variant || 'outlined'}
                        className={`w-full px-3 py-1.5 text-xs/none md:w-auto md:flex-auto ${
                          shouldExtend ? 'col-span-2' : ''
                        }`}
                        onClick={() => {
                          onClick?.(selectedRows);
                        }}
                        {...props}
                      >
                        {text}
                      </Button>
                    );
                  },
                )}
                <CancelButton mobile={false} table={table} />
              </div>
            </div>
          </CustomContainer>
        </div>,
        document.body,
      )}
    </>
  );
};
