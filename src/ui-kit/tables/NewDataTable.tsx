'use client';
import { useMediaQuery, Theme } from '@mui/material';
import { DataGridProps, DataGrid } from './DataGrid';
import { DataTableToolbar } from './DataTableToolbar';
import { DataTableTabs } from './DataTableTabs';
import { cx } from 'cva';

type DataTableProps<T> = Omit<DataGridProps<T>, 'title'> & {
  hideToolbar?: boolean;
  onSearch?: (value: string) => void;
  hideOnMobile?: boolean;
  hideOnDesktop?: boolean;
  tableHeight?: number;
  containerVariant?: 'shadow' | 'none';
  /**
   * @deprecated title shouldn't be used anymore, use tabs instead
   */
  title?: string;
} & (
    | {
        tabs?: {
          title: string;
          value: string;
        }[];
        tabsValue?: undefined;
        onTabChange?: undefined;
      }
    | {
        tabs?: {
          title: string;
          value: string;
        }[];
        tabsValue?: string;
        onTabChange: (value: string) => void;
      }
  );

export const NewDataTable = <T,>({
  tabs,
  tabsValue,
  onTabChange,
  tableHeight,
  slots,
  title,
  hideOnMobile,
  hideOnDesktop,
  containerVariant = 'none',
  ...props
}: DataTableProps<T>) => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md'),
  );

  if (hideOnMobile && isMobile) {
    return null;
  }

  if (hideOnDesktop && !isMobile) {
    return null;
  }

  const tabsToShow: DataTableProps<T>['tabs'] = title
    ? [{ title, value: 'default' }]
    : tabs;

  return (
    <div
      className={cx(
        'rounded-[10px] bg-white',
        containerVariant === 'none' && 'shadow-none',
        containerVariant === 'shadow' && 'shadow-card',
      )}
    >
      <DataTableTabs
        tabs={tabsToShow}
        value={tabsValue}
        onTabChange={onTabChange}
      />

      <div
        className="h-full"
        style={{
          height: tableHeight ? `${tableHeight}px` : 'auto',
        }}
      >
        <DataGrid
          slots={{
            toolbar: DataTableToolbar,
            ...slots,
          }}
          {...props}
        />
      </div>
    </div>
  );
};
