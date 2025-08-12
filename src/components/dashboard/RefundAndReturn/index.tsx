'use client';
import dynamic from 'next/dynamic';
import { USER_ROLES } from '@/constants/auth';
import routes from '@/constants/routes';
import { Refund, RefundWithExtraData } from '@/types/refunds';
import LightboxComponent from '@/ui-kit/LightBox';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { ConditionalWrapper } from '@/ui-kit/containers';
import {
  DataGridColDef,
  DataGridColumnFilters,
  DataGridGetDetailPanelContent,
  DataGridLabel,
  DataGridRowActions,
  MobileDataTable,
  NewDataTable,
} from '@/ui-kit/tables';
import { Link, Typography } from '@/ui-kit/typography';
import { Typography as MuiTypography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Check, X } from '@phosphor-icons/react/dist/ssr';
import Image from 'next/image';
import NextLink from 'next/link';
import { ReactNode, useCallback, useMemo, useState } from 'react';
import { formatPrice } from '@/utils/currency';
import { formatStatus } from '@/utils/format-status';
import { formatTableDate } from '@/utils/formatters';
import { getDataGridLabelRefundStatusColor } from '@/utils/datagrid-label-color';
import { Divider } from '@/ui-kit/divider';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { createQueryString } from '@/utils/query';

const ConfirmRefundModal = dynamic(() => import('./ConfirmRefundModal'));
const RejectRefundModal = dynamic(() => import('./RejectRefundModal'));

interface RefundAndReturnProps {
  allRefunds: RefundWithExtraData[];
  role: USER_ROLES;
}

export const BoxStyle = styled('div')(({ theme }) => ({
  display: 'grid',
  alignItems: 'center',
  backgroundColor: 'common.white',
  boxShadow:
    '0px 4px 53px rgba(0, 0, 0, 0.04), 0px 0.500862px 6.63642px rgba(0, 0, 0, 0.02)',
  marginBottom: '96px',
  borderRadius: '10px',

  [theme.breakpoints.down('sm')]: {
    marginBottom: '60px',
  },
}));

const ImageCell = ({ refund }: { refund: RefundWithExtraData }) => {
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-4 overflow-hidden">
      {refund.images.map((i) => (
        <div
          key={i.id}
          className="relative block h-10 w-10 cursor-pointer overflow-hidden rounded"
          onClick={() => setOpen(true)}
        >
          <Image
            src={i.url}
            alt={`${i.fileName}-image`}
            fill
            className="object-cover"
            sizes="40px"
          />
        </div>
      ))}

      {!!refund?.images?.length && (
        <LightboxComponent
          open={open}
          close={() => setOpen(false)}
          slides={refund.images.map((i) => ({
            src: i.url,
            alt: i.fileName,
          }))}
        />
      )}
    </div>
  );
};

const DetailPanelSection = ({
  title,
  desc,
}: {
  title: string;
  desc: string | ReactNode;
}) => {
  return (
    <div className="flex flex-col gap-3">
      <Typography className="text-text-secondary" variant="inherit">
        {title}
      </Typography>
      {typeof desc === 'string' ? (
        <Typography
          className="w-full border border-solid border-grey-main p-3"
          variant="inherit"
        >
          {desc}
        </Typography>
      ) : (
        desc
      )}
    </div>
  );
};

const DetailPanel: DataGridGetDetailPanelContent<RefundWithExtraData> = ({
  row,
}) => {
  return (
    <div className="space-y-4 p-3">
      {!!row.original.images.length && (
        <DetailPanelSection
          title="Images"
          desc={<ImageCell refund={row.original} />}
        />
      )}
      <DetailPanelSection
        title="Reason"
        desc={row.original?.reason?.name || ''}
      />
      <DetailPanelSection
        title="Description"
        desc={row.original?.description}
      />
      {row.original?.decisionReason && (
        <DetailPanelSection
          title="Confirm / Reject Reason"
          desc={row.original.decisionReason}
        />
      )}
    </div>
  );
};

const getColumns = (
  role: USER_ROLES,
  onClickAction: (
    refund: RefundWithExtraData,
    action: 'CONFIRM' | 'REJECT',
  ) => void,
): {
  columns: DataGridColDef<RefundWithExtraData>[];
  mobileColumns: DataGridColDef<RefundWithExtraData>[];
} => {
  const totalPriceCell: DataGridColDef<RefundWithExtraData> = {
    accessorFn: (row) => row.orderItem?.totalPrice,
    header: 'Total Price',
    meta: {
      flex: 1,
    },
    cell: ({ getValue, row }) => {
      const value = getValue();

      return (
        <Typography className="font-semibold" variant="inherit">
          {typeof value === 'number'
            ? formatPrice(value, {
                currency: row.original.currency,
                shouldRound: false,
              })
            : ''}
        </Typography>
      );
    },
  };

  const refundedAmountCell: DataGridColDef<RefundWithExtraData> = {
    accessorFn: (row) => row.amount,
    header: 'Refunded Amount',

    meta: {
      flex: 1,
    },
    cell: ({ getValue, row }) => {
      const value = getValue();

      return typeof value === 'number'
        ? formatPrice(value, {
            currency: row.original.currency,
            shouldRound: false,
          })
        : '';
    },
  };

  const actionsCell: DataGridColDef<RefundWithExtraData> = {
    header: 'Actions',
    size: 200,
    meta: {
      mobileHideLabel: true,
      mobileColSpan: 2,
    },
    cell: (params) => {
      if (params.row.original.status !== 'PENDING') return null;

      return (
        <DataGridRowActions
          {...params}
          className="flex justify-between"
          actions={[
            <OutlinedButton
              onClick={() => onClickAction(params.row.original, 'CONFIRM')}
              startIcon={<Check size={14} className="text-success-main" />}
              className="h-8 min-h-0 !min-w-0 flex-1 rounded border border-solid border-grey-main text-xs text-black hover:text-black"
              key={'confirm'}
            >
              Confirm
            </OutlinedButton>,
            <OutlinedButton
              onClick={() => onClickAction(params.row.original, 'REJECT')}
              startIcon={<X size={14} className="text-error-main" />}
              key={'reject'}
              className="h-8 min-h-0 !min-w-0 flex-1 rounded border border-solid border-grey-main text-xs text-black hover:text-black"
            >
              Reject
            </OutlinedButton>,
          ]}
        />
      );
    },
  };

  const columns: DataGridColDef<RefundWithExtraData>[] = [
    {
      accessorKey: 'orderNumber',
      header: 'Order Number',
      meta: {
        mobileColSpan: 2,
        mobileHideLabel: true,
        flex: 1,
      },
      cell: (params) => {
        return (
          <div className="flex items-center gap-3.5">
            <ConditionalWrapper
              condition={role === USER_ROLES.SELLER}
              wrapper={(children) => (
                <NextLink
                  href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                    params.row.original.orderId,
                  )}
                  passHref
                  legacyBehavior
                >
                  <Link
                    className="font-semibold text-text-primary"
                    underline="hover"
                  >
                    {children}
                  </Link>
                </NextLink>
              )}
            >
              <>#{params.row.original.orderNumber}</>
            </ConditionalWrapper>
          </div>
        );
      },
    },
    {
      accessorFn: (row) => row.createdAt,
      meta: {
        flex: 1,
      },
      header: 'Date',
      cell: (params) => formatTableDate(params.row.original?.createdAt),
    },

    totalPriceCell,
    refundedAmountCell,
    {
      accessorKey: 'status',
      header: 'Status',
      meta: {
        flex: 1,
      },
      cell: (params) => {
        const status = params.row.original.status;
        return (
          <DataGridLabel
            text={formatStatus(status)}
            color={getDataGridLabelRefundStatusColor(status)}
          />
        );
      },
    },
  ];

  const mobileColumns: DataGridColDef<RefundWithExtraData>[] = [
    {
      header: 'Main',
      meta: {
        mobileColSpan: 2,
        mobileHideLabel: true,
      },
      accessorFn: (row) => row?.orderNumber,
      cell: (params) => {
        const status = params.row.original.status;
        return (
          <>
            <div className="flex items-center gap-1.5">
              <NextLink
                href={routes.SELLER_DASHBOARD.ORDERS.INFO(
                  params.row.original.orderId,
                )}
                passHref
                legacyBehavior
              >
                <Link
                  className="text-sm/none font-semibold text-text-primary"
                  underline="hover"
                >
                  #{params.row.original.orderNumber}
                </Link>
              </NextLink>
              <Divider orientation="vertical" flexItem />
              <Typography variant="inherit">
                {formatTableDate(params.row.original?.createdAt)}
              </Typography>
            </div>
            <div className="absolute right-0 top-0">
              <DataGridLabel
                text={formatStatus(status)}
                color={getDataGridLabelRefundStatusColor(status)}
              />
            </div>
          </>
        );
      },
    },
    totalPriceCell,
    refundedAmountCell,
    {
      accessorKey: 'status',
      header: 'Status',
      meta: {
        flex: 1,
      },
      cell: (params) => {
        const status = params.row.original.status;
        return (
          <DataGridLabel
            text={formatStatus(status)}
            color={getDataGridLabelRefundStatusColor(status)}
          />
        );
      },
    },
  ];

  if (role === USER_ROLES.SELLER) {
    columns.push(actionsCell);
    mobileColumns.push(actionsCell);
  }

  return { columns, mobileColumns };
};

const ReturnText = styled(MuiTypography)(({ theme }) => ({
  fontWeight: '400',
  fontSize: '16px',
  marginBottom: '24px',

  [theme.breakpoints.down('sm')]: {
    fontWeight: '400',
    fontSize: '14px',
    lineHeight: '23px',
    marginBottom: '24px',
  },
}));

const DEFAULT_SELECTED_VALUES = {
  refund: null,
  action: null,
};

const tabs: {
  title: string;
  value: Refund['status'] | 'all';
}[] = [
  {
    title: 'All',
    value: 'all',
  },
  {
    title: 'Pending',
    value: 'PENDING',
  },
  {
    title: 'Confirmed',
    value: 'CONFIRMED',
  },
  {
    title: 'Cancelled',
    value: 'CANCELED',
  },
];

const Table = ({ allRefunds, role }: RefundAndReturnProps) => {
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { push } = useRouter();

  const [selected, setSelected] = useState<{
    refund: RefundWithExtraData | null;
    action: 'CONFIRM' | 'REJECT' | null;
  }>(DEFAULT_SELECTED_VALUES);

  const getDetailPanelContent = useCallback<
    DataGridGetDetailPanelContent<RefundWithExtraData>
  >(({ row }) => <DetailPanel row={row} />, []);

  const statusSearchParam = searchParams.get('status');

  const onTabChange = useCallback(
    (v: string) => {
      const url = createQueryString({
        searchParams,
        name: 'status',
        value: v === 'all' ? '' : v,
        pathname,
      });

      push(url, {
        scroll: false,
      });
    },
    [pathname, push, searchParams],
  );

  const filters = useMemo(() => {
    const filters: DataGridColumnFilters = [];

    if (statusSearchParam) {
      filters.push({
        id: 'status',
        value: statusSearchParam,
      });
    }
    return filters;
  }, [statusSearchParam]);

  return (
    <>
      {role === USER_ROLES.SELLER && (
        <>
          <ConfirmRefundModal
            refund={selected.refund}
            onClose={() => setSelected(DEFAULT_SELECTED_VALUES)}
            open={Boolean(selected.refund && selected.action === 'CONFIRM')}
          />
          <RejectRefundModal
            refund={selected.refund}
            onClose={() => setSelected(DEFAULT_SELECTED_VALUES)}
            open={Boolean(selected.refund && selected.action === 'REJECT')}
          />
        </>
      )}
      <NewDataTable
        enableRowSelection={false}
        tabs={tabs}
        tabsValue={statusSearchParam || 'all'}
        data={allRefunds}
        hideOnMobile
        tableHeight={600}
        containerVariant="shadow"
        columns={
          getColumns(role, (refund, action) => {
            setSelected({ refund, action });
          }).columns
        }
        onTabChange={onTabChange}
        getDetailPanelContent={getDetailPanelContent}
        columnFilters={filters}
      />
      <MobileDataTable
        tabs={tabs}
        data={allRefunds}
        tabsValue={statusSearchParam || 'all'}
        columnNumber={2}
        onTabChange={onTabChange}
        columnsSpaceBetween={true}
        containerVariant="shadow"
        columns={
          getColumns(role, (refund, action) => {
            setSelected({ refund, action });
          }).mobileColumns
        }
        columnFilters={filters}
        getDetailPanelContent={getDetailPanelContent}
        initialState={{
          columnVisibility: {
            status: false,
          },
        }}
      />
    </>
  );
};

const RefundAndReturn = ({ allRefunds, role }: RefundAndReturnProps) => {
  const getContent = () => {
    if (
      role === USER_ROLES.SELLER ||
      Boolean(allRefunds.length && role === USER_ROLES.USER)
    ) {
      return <Table allRefunds={allRefunds} role={role} />;
    } else if (role === USER_ROLES.USER && !allRefunds.length) {
      return (
        <>
          <MuiTypography fontSize="24px" fontWeight="bold" sx={{ mb: '8px' }}>
            You don&apos;t have any returns yet.
          </MuiTypography>
          <ReturnText>
            To make a return, go to My Orders, click on the order number and
            select Return Items.
          </ReturnText>
          <NextLink href={routes.DASHBOARD.MY_ORDERS} legacyBehavior passHref>
            <ContainedButton
              className="mb-[60px] h-12 w-52 md:mb-0"
              type="submit"
              size="large"
            >
              My orders
            </ContainedButton>
          </NextLink>
        </>
      );
    }

    return null;
  };

  return (
    <div>
      <div>{getContent()}</div>
    </div>
  );
};

export default RefundAndReturn;
