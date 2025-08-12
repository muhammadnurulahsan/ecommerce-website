'use client';
import MobileDataGrid, { MobileDataGridProps } from './MobileDataGrid';
import { Theme, useMediaQuery } from '@mui/material';
import { DataTableToolbar } from './DataTableToolbar';
import { DataTableTabs } from './DataTableTabs';
import { cx } from 'cva';

type MobileDataTableProps<T> = MobileDataGridProps<T> & {
  /**
   * @deprecated title shouldn't be used anymore, use tabs instead
   */
  title?: string;
  tabs?: {
    title: string;
    value: string;
  }[];
  tabsValue?: string;
  containerVariant?: 'shadow' | 'none';

  showOnlyOnMobile?: boolean;
  showOnlyOnDesktop?: boolean;
  onTabChange?: (value: string) => void;

  noPaddingBottom?: boolean;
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

export const MobileDataTable = <T,>({
  title,
  showOnlyOnMobile = true,
  showOnlyOnDesktop = false,
  tabs,
  tabsValue,
  containerVariant = 'none',
  onTabChange,
  noPaddingBottom,
  ...props
}: MobileDataTableProps<T>) => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md'),
  );

  if (showOnlyOnMobile && !isMobile && !showOnlyOnDesktop) {
    return null;
  }

  if (showOnlyOnDesktop && isMobile) {
    return null;
  }

  const tabsToShow: MobileDataTableProps<T>['tabs'] = title
    ? [{ title, value: 'default' }]
    : tabs;

  return (
    <div
      className={cx(
        'rounded-[10px] bg-white',
        containerVariant === 'none' && 'shadow-none',
        containerVariant === 'shadow' && 'shadow-card',
        props?.hideFooter && !noPaddingBottom && 'pb-6',
      )}
    >
      <DataTableTabs
        tabs={tabsToShow}
        value={tabsValue}
        onTabChange={onTabChange}
      />
      <MobileDataGrid
        slots={{
          toolbar: DataTableToolbar,
          ...props.slots,
        }}
        {...props}
      />
    </div>
  );
};
