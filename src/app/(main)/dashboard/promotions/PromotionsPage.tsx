'use client';
import routes from '@/constants/routes';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { handleRequestError } from '@/lib/request-error';
import { deletePromoCode } from '@/services/API/seller/promo-codes';
import { PromotionalCode } from '@/types/promotional-code';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { ModalContainer, ModalCardContainer } from '@/ui-kit/containers';
import {
  DataGridColDef,
  DataGridColumnFilters,
  DataGridLabel,
  DataGridLabelProps,
  DataGridRowActions,
  MobileDataTable,
} from '@/ui-kit/tables';
import { MobileHeading, Typography } from '@/ui-kit/typography';
import { formatPrice } from '@/utils/currency';
import { createQueryString } from '@/utils/query';
import { Box, Stack, Theme, useMediaQuery } from '@mui/material';
import { Pencil, Plus, Trash } from '@phosphor-icons/react/dist/ssr';
import { CellContext } from '@tanstack/react-table';
import dayjs from 'dayjs';
import Link from 'next/link';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { useMemo, useState } from 'react';

enum TableStatusEnum {
  ACTIVE = 'active',
  EXPIRED = 'expired',
  NOT_STARTED = 'not_started',
}

const CreateNewButton = ({ mobile }: { mobile?: boolean }) => {
  return (
    <Link passHref legacyBehavior href={routes.SELLER_DASHBOARD.PROMOTIONS.NEW}>
      <ContainedButton endIcon={<Plus size={18} />} size="medium">
        {mobile ? 'Create New' : 'Create New Promo Code'}
      </ContainedButton>
    </Link>
  );
};

const formatDate = (date: string | Date) => dayjs(date).format('MMM DD, YYYY');

const Table = ({ promotions }: { promotions: PromotionalCode[] }) => {
  const [deleting, setDeleting] = useState<null | number>(null);
  const [isLoading, setIsLoading] = useState(false);
  const sellerCurrency = useSellerCurrency();
  const { push, refresh } = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const searchParamStatus = searchParams.get('status');

  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md'),
  );

  const onClose = () => setDeleting(null);

  const confirmDelete = async () => {
    if (!deleting) return;
    setIsLoading(true);

    try {
      const res = await deletePromoCode(deleting);
      showSuccessSnackbar(res.message);
      refresh();
      onClose();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setIsLoading(false);
    }
  };

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (params: CellContext<PromotionalCode, unknown>) => {
      return (
        <DataGridRowActions
          {...params}
          actions={[
            <DataGridRowActions.Action
              label="Edit"
              icon={<Pencil size={18} />}
              key="edit"
              showInMenu
              onClick={() =>
                push(
                  routes.SELLER_DASHBOARD.PROMOTIONS.UPDATE(
                    params.row.original.id,
                  ),
                )
              }
            />,
            <DataGridRowActions.Action
              label="Delete"
              key="delete"
              icon={<Trash size={18} />}
              showInMenu
              onClick={() => setDeleting(params.row.original.id)}
            />,
          ]}
        />
      );
    };

    const columns: DataGridColDef<PromotionalCode>[] = [
      {
        accessorFn: (row) => row.name,
        header: 'Name',
        meta: {
          mobileColSpan: isMobile ? 2 : 5,
          mobileHideLabel: true,
        },
        size: 160,
        cell: (params) => {
          const name = params.getValue() as string;
          return (
            <div className="w-full">
              <div className="flex flex-col gap-1 border-b border-solid border-grey-main pb-3">
                <div className="flex items-center justify-between">
                  <Typography className="text-sm/none font-semibold">
                    {name}
                  </Typography>
                  <div>{getRowActions(params)}</div>
                </div>
                <Typography className="text-xs/none md:hidden">
                  Code{' '}
                  <Typography
                    component="span"
                    className="font-semibold"
                    variant="inherit"
                  >
                    {params.row.original.code}
                  </Typography>
                </Typography>
              </div>
            </div>
          );
        },
      },
      {
        id: 'status',
        header: 'Status',
        filterFn: 'arrIncludesSome',
        size: 100,
        accessorFn: (row) => {
          let status = TableStatusEnum.ACTIVE;
          const startDate = row.valid_from;
          const endDate = row.valid_until;

          if (
            startDate &&
            dayjs(startDate as PromotionalCode['valid_from']).isAfter(dayjs())
          ) {
            status = TableStatusEnum.NOT_STARTED;
          }

          if (
            endDate &&
            dayjs(endDate as PromotionalCode['valid_until']).isBefore(dayjs())
          ) {
            status = TableStatusEnum.EXPIRED;
          }

          return [status]; // we need array so arrIncludesSome filter fn works
        },
        cell: ({ getValue }) => {
          let status = (getValue() as string[])[0]; //
          let statusColor: DataGridLabelProps['color'] = 'success';

          if (status === TableStatusEnum.NOT_STARTED) {
            status = 'Not Started';
            statusColor = 'warning';
          }

          if (status === TableStatusEnum.EXPIRED) {
            status = 'Expired';
            statusColor = 'error';
          }

          if (status === TableStatusEnum.ACTIVE) {
            status = 'Active';
            statusColor = 'success';
          }

          return <DataGridLabel text={status} color={statusColor} />;
        },
      },

      {
        id: 'code',
        accessorFn: (row) => row.code,
        header: 'Code',
        size: 100,
        cell: (params) => (
          <Typography className="font-semibold" variant="inherit">
            {params.getValue() as string}
          </Typography>
        ),
      },
      {
        accessorFn: (row) => row.discount,
        header: 'Discount',
        size: 100,
        cell: ({ row }) => {
          const value = row.original?.discount;

          if (value === undefined || value === null) return null;

          return (
            <Typography className="font-semibold" variant="inherit">
              {row.original.type === 'FIXED' &&
                formatPrice(value, {
                  currency: sellerCurrency,
                  shouldRound: true,
                })}
              {row.original.type === 'PERCENTAGE' && `${value}%`}
            </Typography>
          );
        },
      },
      {
        accessorFn: (row) => row.valid_from,
        header: 'Start Date',
        size: 160,

        cell: ({ row }) => {
          const value = row.original?.valid_from;
          if (!value) return null;

          return (
            <Typography className="font-semibold" variant="inherit">
              {formatDate(value)}
            </Typography>
          );
        },
      },
      {
        accessorFn: (row) => row.valid_until,
        header: 'Ends Date',
        size: 160,
        cell: ({ row }) => {
          const value = row.original?.valid_until;

          return (
            <Typography className="font-semibold" variant="inherit">
              {value ? formatDate(value) : 'Never'}
            </Typography>
          );
        },
      },
    ];

    return {
      columns,
      mobileColumns: columns.filter((col) => col.id !== 'code'),
    };
  }, [isMobile, push, sellerCurrency]);

  const filters = useMemo<DataGridColumnFilters>(() => {
    if (searchParamStatus === 'all') return [];
    if (searchParamStatus === 'active')
      return [
        {
          id: 'status',
          value: [TableStatusEnum.ACTIVE],
        },
      ];
    if (searchParamStatus === 'inactive')
      return [
        {
          id: 'status',
          value: [TableStatusEnum.NOT_STARTED, TableStatusEnum.EXPIRED],
        },
      ];

    return [];
  }, [searchParamStatus]);

  return (
    <>
      <div className="mt-6 shadow-card">
        <ModalContainer open={!!deleting} onClose={onClose}>
          <ModalCardContainer
            title="Are you sure you want to delete this promo code?"
            titleSx={{
              fontSize: '18px',
              textAlign: 'left',
            }}
            minHeight="auto"
          >
            <Stack spacing={3} sx={{ pt: 3, height: '100%' }}>
              <Typography>This action can&apos;t be undone</Typography>
              <Box
                sx={{
                  display: 'flex',
                  flexDirection: {
                    xs: 'column',
                    sm: 'row',
                  },
                  rowGap: 1,
                  columnGap: 2,
                  mt: 'auto',
                  flex: 1,
                  justifyContent: 'flex-end',
                }}
              >
                <ContainedButton
                  fullWidth
                  color="error"
                  onClick={confirmDelete}
                  loading={isLoading}
                >
                  Confirm
                </ContainedButton>
                <OutlinedButton onClick={onClose} fullWidth>
                  Cancel
                </OutlinedButton>
              </Box>
            </Stack>
          </ModalCardContainer>
        </ModalContainer>

        <MobileDataTable
          data={promotions}
          columns={isMobile ? mobileColumns : columns}
          tabs={[
            {
              title: 'All Promotions',
              value: 'all',
            },
            {
              title: 'Active',
              value: 'active',
            },
            {
              title: 'Inactive',
              value: 'inactive',
            },
          ]}
          hideColumnSelector
          tabsValue={searchParamStatus || 'all'}
          onTabChange={(value) => {
            const url = createQueryString({
              name: 'status',
              value: value === 'all' ? '' : value,
              pathname,
              searchParams,
            });

            push(url, {
              scroll: false,
            });
          }}
          columnFilters={filters}
          showOnlyOnMobile={false}
          columnNumber={isMobile ? 2 : 5}
          mobileVariant="bordered"
          mobileDensity={isMobile ? 'compact' : 'default'}
          mobileCellDirection={isMobile ? 'column' : 'row'}
        />
      </div>
    </>
  );
};

const PromotionsPage = ({ promotions }: { promotions: PromotionalCode[] }) => {
  return (
    <div>
      <div className="flex items-center justify-between md:hidden">
        <MobileHeading title="Promotions" />
        <CreateNewButton mobile />
      </div>
      <div className="hidden items-center justify-between gap-5 md:flex">
        <Typography
          component="h4"
          className="text-lg font-semibold md:text-2xl"
        >
          Promotions
        </Typography>

        <CreateNewButton />
      </div>

      <Table promotions={promotions} />
    </div>
  );
};

export default PromotionsPage;
