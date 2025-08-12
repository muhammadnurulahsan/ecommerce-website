import NextLink from 'next/link';
import {
  DataGridRowActions,
  NewDataTable,
  type DataGridColDef,
  DataGridGetDetailPanelContent,
  DataGridLabel,
} from '@/ui-kit/tables';
import { useCallback, useMemo, useState } from 'react';
import { AllCustomers } from '@/types/allCustomers';
import { ChatCircle } from '@phosphor-icons/react';
import { useSocketStore } from '@/hooks/stores/useSocketStore';
import { MobileDataTable } from '@/ui-kit/tables';
import { BackLinkButton } from '@/ui-kit/buttons';
import { Link, MobileHeading, Typography } from '@/ui-kit/typography';
import { CellContext, Row } from '@tanstack/react-table';
import { GetCustomersStatsResponse } from '@/services/API/allCustomers';
import DashboardStatsCards from '../dashboard/DashboardStatsCards';
import {
  ShoppingCartSimple,
  User,
  Money,
} from '@phosphor-icons/react/dist/ssr';
import { calculateOrderTotal, formatPrice } from '@/utils/currency';
import { useSellerOrders } from '@/hooks/queries/seller/useSellerOrders';
import { SellerOrder } from '@/types/sellerOrders';
import { formatTableDate } from '@/utils/formatters';
import { formatStatus } from '@/utils/format-status';
import {
  getDataGridLabelOrderFulfillmentStatusColor,
  getDataGridLabelOrderPaymentStatusColor,
} from '@/utils/datagrid-label-color';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import routes from '@/constants/routes';

interface CustomersOrdersProps {
  customers: AllCustomers[];
  stats: GetCustomersStatsResponse;
}

const DetailPanelContent = ({ row }: { row: Row<AllCustomers> }) => {
  const { orders = [], isLoading } = useSellerOrders({
    customerEmail: row.original.email,
  });
  const sellerCurrency = useSellerCurrency();

  const { columns, mobileColumns } = useMemo(() => {
    const columns: DataGridColDef<SellerOrder>[] = [
      {
        accessorFn: (row) => row.orderNumber,
        header: 'Order Number',
        meta: {
          flex: 1,
        },
        cell: (params) => {
          return (
            <NextLink
              href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                params.row.original?.id,
              )}
              passHref
              legacyBehavior
            >
              <Link className="text-text-primary" underline="hover">
                {params.getValue() as string}
              </Link>
            </NextLink>
          );
        },
      },
      {
        accessorFn: (row) => row.createdAt,
        header: 'Date',
        meta: {
          flex: 1,
        },

        cell: (params) => {
          const value = params.row.original?.createdAt;
          return formatTableDate(value);
        },
      },
      {
        accessorFn: (row) => row.paymentStatus,
        header: 'Payment',
        meta: {
          flex: 1,
        },

        cell: (params) => {
          const value = params.row.original?.paymentStatus;
          return (
            <DataGridLabel
              text={formatStatus(value)}
              color={getDataGridLabelOrderPaymentStatusColor(value)}
            />
          );
        },
      },
      {
        accessorFn: (row) => row.fulfillmentStatus,
        header: 'Status',
        meta: {
          flex: 1,
        },

        cell: (params) => {
          const value = params.row.original?.fulfillmentStatus;
          return (
            <DataGridLabel
              text={formatStatus(value)}
              color={getDataGridLabelOrderFulfillmentStatusColor(value)}
            />
          );
        },
      },
      {
        header: 'Total Price',
        meta: {
          flex: 1,
        },
        accessorFn: (row) =>
          calculateOrderTotal({
            items: row.items,
            sellerCurrency,
            paymentCurrency: row.paymentCurrency,
            rates: row.rates || {},
          }),
        cell: (params) => {
          const value = params.getValue() as number;
          return (
            <Typography className="font-semibold" variant="inherit">
              {formatPrice(value, {
                currency: sellerCurrency,
                locale: false,
                shouldRound: false,
              })}
            </Typography>
          );
        },
      },
    ];

    const mobileColumns: DataGridColDef<SellerOrder>[] = [
      {
        accessorFn: (row) => row.orderNumber,
        header: 'Order Number',
        meta: {
          flex: 1,
        },
        cell: (params) => {
          return (
            <div className="flex items-center gap-2">
              <NextLink
                href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                  params.row.original?.id,
                )}
                passHref
                legacyBehavior
              >
                <Link
                  className="font-semibold text-text-primary"
                  underline="hover"
                >
                  {params.row.original?.orderNumber}
                </Link>
              </NextLink>

              <DataGridLabel
                text={formatStatus(params.row.original?.paymentStatus)}
                color={getDataGridLabelOrderPaymentStatusColor(
                  params.row.original?.paymentStatus,
                )}
              />
            </div>
          );
        },
      },
      {
        header: 'Price',
        meta: {
          flex: 1,
        },
        accessorFn: (row) =>
          calculateOrderTotal({
            items: row.items,
            sellerCurrency,
            paymentCurrency: row.paymentCurrency,
            rates: row.rates || {},
          }),
        cell: (params) => {
          const value = params.getValue() as number;
          return (
            <Typography className="font-semibold" variant="inherit">
              {formatPrice(value, {
                currency: sellerCurrency,
                locale: false,

                shouldRound: false,
              })}
            </Typography>
          );
        },
      },
    ];
    return {
      columns,
      mobileColumns,
    };
  }, [sellerCurrency]);

  const data = useMemo(() => orders?.slice(0, 3) || [], [orders]);
  return (
    <div>
      <NewDataTable
        data={data}
        loading={isLoading}
        columns={columns}
        hideFooter
        hideOnMobile
        hideToolbar
        columnHeaderHeight={42}
        getRowHeight={() => 48}
      />
      <NewDataTable
        data={data}
        loading={isLoading}
        columns={mobileColumns}
        hideFooter
        hideToolbar
        hideOnDesktop
        columnHeaderHeight={32}
        getRowHeight={() => 48}
      />
    </div>
  );
};

const Table = ({ customers }: Pick<CustomersOrdersProps, 'customers'>) => {
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const createChat = useSocketStore((state) => state.createChat);

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (
      params: CellContext<AllCustomers, unknown>,
      asIcon?: boolean,
    ) => (
      <DataGridRowActions
        {...params}
        actions={[
          <DataGridRowActions.Action
            disabled={isCreatingChat || !params?.row?.original.id}
            onClick={async () => {
              if (!params?.row?.original.id || isCreatingChat) return;
              setIsCreatingChat(true);
              createChat({
                userId: params?.row?.original?.id,
              });
            }}
            label="Chat"
            key={`chat-with-client-${params.row.id}`}
            inlineVariant={asIcon ? 'icon' : 'button'}
            icon={
              <ChatCircle
                size={asIcon ? 16 : 12}
                className="text-text-primary"
              />
            }
          />,
        ]}
      />
    );

    const result: DataGridColDef<AllCustomers>[] = [
      {
        id: 'name',
        header: 'Name',
        accessorFn: (row) => {
          return [row.firstName, row.lastName].filter(Boolean).join(' ');
        },
        meta: {
          mobileColSpan: 2,
          mobileHideLabel: true,
          flex: 1,
        },
        cell: (params) => {
          return (
            <div className="flex w-full items-center justify-between">
              <span>{params.getValue() as string}</span>
              <div className="md:hidden">{getRowActions(params, true)}</div>
            </div>
          );
        },
      },
      {
        id: 'email',
        accessorFn: (row) => row.email,
        header: 'Client Email',
        meta: {
          flex: 1,
          mobileColSpan: 2,
        },
      },
      {
        accessorFn: (row) => row.orders_count,
        header: 'Total Orders',
        meta: {
          flex: 1,
          align: 'center',
          headerAlign: 'center',
        },
      },
      {
        header: 'Total Amount',
        accessorFn: (row) => row.orders_amount,
        cell: (params) => {
          const value = Number(params.row.original?.orders_amount);

          if (Number.isNaN(value)) return null;

          return (
            <Typography className="font-semibold" variant="inherit">
              {formatPrice(value, {
                currency: params.row.original.currency || 'USD',
                locale: false,
                shouldRound: false,
              })}
            </Typography>
          );
        },
        meta: {
          flex: 1,
          align: 'center',
          headerAlign: 'center',
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          align: 'center',
          headerAlign: 'center',
        },
        cell: (params) => getRowActions(params),
        size: 100,
      },
    ];

    return {
      columns: result,
      mobileColumns: result
        .filter((col) => col.id !== 'actions')
        .map((col) => {
          if (col.id === 'email') {
            col.header = 'Client';
          }
          return col;
        }),
    };
  }, [createChat, isCreatingChat]);

  const getDetailPanelContent = useCallback<
    DataGridGetDetailPanelContent<AllCustomers>
  >(({ row }) => <DetailPanelContent row={row} />, []);

  return (
    <div className="mb-14 md:mb-24">
      <NewDataTable
        tabs={[
          {
            title: 'All Customers',
            value: 'all',
          },
        ]}
        columns={columns}
        data={customers}
        hideOnMobile
        getDetailPanelContent={getDetailPanelContent}
      />
      <MobileDataTable
        columns={mobileColumns}
        data={customers}
        tabs={[
          {
            title: 'All Customers',
            value: 'all',
          },
        ]}
        columnNumber={2}
        getDetailPanelContent={getDetailPanelContent}
      />
    </div>
  );
};

const CustomersPage = ({ customers, stats }: CustomersOrdersProps) => {
  return (
    <div>
      <BackLinkButton />
      <MobileHeading title="Customers" />
      <div className="space-y-5 md:space-y-7">
        <DashboardStatsCards
          cards={[
            {
              title: 'Customers',
              value: stats.customers,
              icon: <User size={18} />,
            },
            {
              title: 'Orders',
              value: stats.orders,
              icon: <ShoppingCartSimple size={18} />,
            },
            {
              title: 'Order Amount',
              value: formatPrice(stats?.revenue?.amount || 0, {
                currency: stats?.revenue?.currency || 'USD',
                locale: false,
                shouldRound: false,
              }),
              icon: <Money size={18} />,
            },
          ]}
        />
        <Table customers={customers} />
      </div>
    </div>
  );
};

export default CustomersPage;
