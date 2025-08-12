'use client';
import NextLink from 'next/link';
import Image from 'next/image';
import {
  DataGridColDef,
  DataGridColumnFilters,
  DataGridGetDetailPanelContent,
  DataGridLabel,
  DataGridLabelProps,
  DataGridRowActions,
  MobileDataTable,
  NewDataTable,
} from '@/ui-kit/tables';
import { SellerOrder } from '@/types/sellerOrders';
import routes from '@/constants/routes';
import { OrderItem, OrderPaymentStatus } from '@/types/orders';
import { useCallback, useMemo, useState } from 'react';
import { useSocketStore } from '@/hooks/stores/useSocketStore';
import { Link, Typography } from '@/ui-kit/typography';
import { CellContext, Row } from '@tanstack/react-table';
import { calculateOrderTotal, formatPrice } from '@/utils/currency';
import { createCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import { useSellerOrder } from '@/hooks/queries/seller/useSellerOrder';
import { formatStatus } from '@/utils/format-status';
import { ChatCircle } from '@phosphor-icons/react/dist/ssr';
import { Divider } from '@/ui-kit/divider';
import { formatTableDate } from '@/utils/formatters';
import {
  getDataGridLabelOrderFulfillmentStatusColor,
  getDataGridLabelOrderItemStatusColor,
  getDataGridLabelOrderPaymentStatusColor,
} from '@/utils/datagrid-label-color';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createQueryString } from '@/utils/query';

const tableTabs: { title: string; value: OrderPaymentStatus | 'all' }[] = [
  {
    title: 'All Orders',
    value: 'all',
  },
  {
    title: 'Paid',
    value: OrderPaymentStatus.PAID,
  },
  {
    title: 'Unpaid',
    value: OrderPaymentStatus.UNPAID,
  },
];

const DetailPanel = ({ row }: { row: Row<SellerOrder> }) => {
  const { order, isLoading } = useSellerOrder(row.original.id);

  const sellerCurrency = useSellerCurrency();
  const converter = useMemo(() => {
    return createCurrencyConverter(order?.rates || {});
  }, [order?.rates]);

  const { columns, mobileColumns } = useMemo(() => {
    const columns: DataGridColDef<OrderItem>[] = [
      {
        header: 'Product',
        accessorFn: (row) => row.product?.name || '',
        cell: (params) => {
          const image = params?.row?.original?.product?.images?.[0];
          return (
            <div className="flex items-center gap-3">
              {image && (
                <Image
                  src={image.url}
                  alt={params?.row?.original?.product?.name || 'product image'}
                  width={32}
                  height={32}
                  className="rounded object-cover"
                />
              )}
              <Typography
                noWrap
                className="w-[150px] font-semibold"
                variant="inherit"
              >
                {params.row.original?.product?.name}
              </Typography>
            </div>
          );
        },
      },
      {
        header: 'Quantity',
        accessorFn: (row) => row.quantity,
      },
      {
        header: 'Price',
        accessorFn: (row) =>
          converter(row.totalPrice || 0, {
            from: order?.paymentCurrency || null,
            to: sellerCurrency,
          }),
        cell: (params) =>
          formatPrice(params.getValue<number>(), {
            currency: sellerCurrency,
            locale: false,
            shouldRound: false,
          }),
      },
      {
        header: 'Status',
        accessorFn: (row) => row.status,
        cell: (params) => {
          const value = params.row.original.status;
          const color: DataGridLabelProps['color'] =
            getDataGridLabelOrderItemStatusColor(value);

          return <DataGridLabel text={formatStatus(value)} color={color} />;
        },
      },
    ];

    const mobileColumns: DataGridColDef<OrderItem>[] = [
      {
        header: 'Product',
        accessorFn: (row) => row.product?.name || '',
        size: 120,
        cell: (params) => {
          const image = params?.row?.original?.product?.images?.[0];
          return (
            <div className="flex items-center gap-3">
              {image && (
                <Image
                  src={image.url}
                  alt={params?.row?.original?.product?.name || 'product image'}
                  width={32}
                  height={32}
                  className="rounded object-cover"
                />
              )}
              <Typography
                noWrap
                className="w-16 font-semibold"
                variant="inherit"
              >
                {params.row.original?.product?.name}
              </Typography>
            </div>
          );
        },
      },
      {
        header: '#',
        accessorFn: (row) => row.quantity,
      },
      {
        header: 'Price',
        meta: {
          flex: 1,
        },
        accessorFn: (row) =>
          converter(row.totalPrice || 0, {
            from: order?.paymentCurrency || null,
            to: sellerCurrency,
          }),
        cell: (params) => (
          <Typography className="font-semibold" variant="inherit">
            {formatPrice(params.getValue<number>(), {
              currency: sellerCurrency,
              locale: false,

              shouldRound: false,
            })}
          </Typography>
        ),
      },
    ];

    return { columns, mobileColumns };
  }, [converter, order?.paymentCurrency, sellerCurrency]);

  const data = order?.items || [];
  return (
    <div>
      <NewDataTable
        data={data}
        columns={columns}
        loading={isLoading}
        hideOnMobile
        hideFooter
        hideToolbar
        columnHeaderHeight={42}
        getRowHeight={() => 48}
      />
      <NewDataTable
        data={data}
        columns={mobileColumns}
        loading={isLoading}
        hideFooter
        hideToolbar
        hideOnDesktop
        columnHeaderHeight={32}
        getRowHeight={() => 48}
      />
    </div>
  );
};

export const OrdersPageTable = ({
  sellerOrders = [],
}: {
  sellerOrders: SellerOrder[];
}) => {
  const sellerCurrency = useSellerCurrency();
  const [isCreatingChat, setIsCreatingChat] = useState(false);
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { push } = useRouter();

  const createChat = useSocketStore((state) => state.createChat);

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (
      params: CellContext<SellerOrder, unknown>,
      asIcon?: boolean,
    ) => (
      <DataGridRowActions
        {...params}
        actions={[
          <DataGridRowActions.Action
            disabled={isCreatingChat}
            onClick={async () => {
              if (!params?.row?.original.customer?.id || isCreatingChat) return;
              setIsCreatingChat(true);
              createChat({
                userId: params?.row?.original.customer?.id,
              });
            }}
            icon={
              <ChatCircle
                size={asIcon ? 16 : 12}
                className="text-text-primary"
              />
            }
            label="Chat"
            key={params.row.original.id}
            inlineVariant={asIcon ? 'icon' : 'button'}
          />,
        ]}
      />
    );

    const paymentCol: DataGridColDef<SellerOrder> = {
      id: 'paymentStatus',
      accessorFn: (row) => row.paymentStatus,
      header: 'Payment',
      size: 120,
      cell: (params) => {
        const value = params.row.original.paymentStatus;
        const color: DataGridLabelProps['color'] =
          getDataGridLabelOrderPaymentStatusColor(value);

        return <DataGridLabel text={formatStatus(value)} color={color} />;
      },
    };
    const statusCol: DataGridColDef<SellerOrder> = {
      accessorFn: (row) => row.fulfillmentStatus,
      header: 'Status',
      size: 120,
      cell: (params) => {
        const value = params.row.original.fulfillmentStatus;
        return (
          <DataGridLabel
            text={formatStatus(value)}
            color={getDataGridLabelOrderFulfillmentStatusColor(value)}
          />
        );
      },
    };

    const totalPriceCol: DataGridColDef<SellerOrder> = {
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
    };

    const clientCol: DataGridColDef<SellerOrder> = {
      accessorKey: 'client',
      header: 'Client',
      size: 180,
      accessorFn: (row) => {
        if (row.customer) {
          const { firstName, lastName } = row.customer;
          return `${firstName} ${lastName}`;
        } else {
          const { firstName, lastName } = row.shipping;
          return `${firstName} ${lastName}`;
        }
      },
    };

    const result: DataGridColDef<SellerOrder>[] = [
      {
        accessorFn: (row) => row?.orderNumber || row?.id,
        header: 'Order Number',
        size: 150,
        meta: {
          mobileHideLabel: true,
          mobileColSpan: 2,
        },
        cell: (params) => {
          return (
            <div className="flex items-center gap-3.5">
              <NextLink
                passHref
                legacyBehavior
                href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                  params.row.original.id,
                )}
              >
                <Link
                  className="font-semibold text-text-primary"
                  variant="inherit"
                >
                  #{params.row.original.orderNumber}
                </Link>
              </NextLink>
            </div>
          );
        },
      },
      {
        accessorKey: 'createdAt',
        header: 'Date',
        size: 160,
        cell: (params) =>
          formatTableDate(params.getValue() as SellerOrder['createdAt']),
      },
      clientCol,
      paymentCol,
      statusCol,
      totalPriceCol,
      {
        header: 'Actions',
        size: 80,
        cell: (params) => {
          return getRowActions(params);
        },
      },
    ];

    const mobileResult: DataGridColDef<SellerOrder>[] = [
      {
        header: 'Main',
        meta: {
          mobileHideLabel: true,
          mobileColSpan: 2,
        },
        cell: (params) => {
          return (
            <div className="flex w-full items-center justify-between gap-3">
              <div className="flex items-center gap-1">
                <NextLink
                  passHref
                  legacyBehavior
                  href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                    params.row.original.id,
                  )}
                >
                  <Link
                    className="text-sm/none font-semibold text-text-primary"
                    variant="inherit"
                    noWrap
                  >
                    #{params.row.original.orderNumber}
                  </Link>
                </NextLink>

                <Divider flexItem orientation="vertical" />
                <Typography variant="inherit">
                  {formatTableDate(params.row.original.createdAt)}
                </Typography>
              </div>
              <div>{getRowActions(params, true)}</div>
            </div>
          );
        },
      },
      clientCol,
      totalPriceCol,
      paymentCol,
      statusCol,
    ];

    return {
      columns: result,
      mobileColumns: mobileResult,
    };
  }, [createChat, isCreatingChat, sellerCurrency]);

  const getDetailPanelContent = useCallback<
    DataGridGetDetailPanelContent<SellerOrder>
  >(({ row }) => <DetailPanel row={row} />, []);
  const paymentStatusSearchParam = searchParams.get('paymentStatus');

  const filters = useMemo(() => {
    const filters: DataGridColumnFilters = [];

    if (paymentStatusSearchParam) {
      filters.push({
        id: 'paymentStatus',
        value: paymentStatusSearchParam,
      });
    }

    return filters;
  }, [paymentStatusSearchParam]);

  const onTabChange = useCallback(
    (value: string) => {
      const url = createQueryString({
        searchParams,
        name: 'paymentStatus',
        value: value === 'all' ? '' : value,
        pathname,
      });

      push(url, {
        scroll: false,
      });
    },
    [pathname, push, searchParams],
  );

  return (
    <div className="mb-14 md:mb-24">
      <NewDataTable
        tabs={tableTabs}
        tabsValue={paymentStatusSearchParam || 'all'}
        onTabChange={onTabChange}
        data={sellerOrders}
        columns={columns}
        tableHeight={800}
        getDetailPanelContent={getDetailPanelContent} //the callback is needed or it will throw "Rendered more hooks than during the previous render"
        hideOnMobile
        columnFilters={filters}
        containerVariant="shadow"
      />
      <MobileDataTable
        tabs={tableTabs}
        tabsValue={paymentStatusSearchParam || 'all'}
        onTabChange={onTabChange}
        columns={mobileColumns}
        columnNumber={2}
        data={sellerOrders}
        getDetailPanelContent={getDetailPanelContent} //the callback is needed or it will throw "Rendered more hooks than during the previous render"
        columnFilters={filters}
        containerVariant="shadow"
      />
    </div>
  );
};
