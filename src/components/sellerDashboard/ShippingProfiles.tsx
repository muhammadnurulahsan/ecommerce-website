import Link from 'next/link';
import routes from '@/constants/routes';
import {
  DataGridColDef,
  DataGridLabel,
  DataGridRowActions,
  MobileDataTable,
  NewDataTable,
} from '@/ui-kit/tables';
import { ContainedButton, OutlinedButton, Button } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';
import { ShippingProfile } from '@/types/shippingProfiles';
import { Pencil, Trash } from '@phosphor-icons/react';
import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import { useCallback, useMemo, useState } from 'react';
import { deleteShippingProfile } from '@/services/API/shipping-profiles';
import { mutate } from 'swr';
import { useShippingProfiles } from '@/hooks/queries/useShippingProfiles';
import { SELLER } from '@/constants/api';
import { useRouter } from 'next/navigation';
import { Country } from '@/types/countries';
import { handleRequestError } from '@/lib/request-error';
import { CellContext } from '@tanstack/react-table';
import { formatPrice } from '@/utils/currency';
import { useSellerCurrency } from '@/hooks/queries/useProfile';

const ShippingProfiles = () => {
  const [deleting, setDeleting] = useState<number | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { shippingProfiles = [] } = useShippingProfiles();
  const sellerCurrency = useSellerCurrency();

  const { push } = useRouter();

  const confirmDelete = useCallback(async () => {
    if (!deleting) return;
    setIsLoading(true);

    try {
      await deleteShippingProfile(deleting);
      mutate(SELLER.SHIPPING_PROFILES.LIST);
      setDeleting(null);
    } catch (error) {
      handleRequestError(error);
    } finally {
      setIsLoading(false);
    }
  }, [deleting]);

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (params: CellContext<ShippingProfile, unknown>) => {
      return (
        <DataGridRowActions
          {...params}
          actions={[
            <DataGridRowActions.Action
              label="Edit"
              key="edit"
              showInMenu
              icon={<Pencil size={18} />}
              onClick={() =>
                push(
                  routes.SELLER_DASHBOARD.SHIPPING.UPDATE(
                    params.row.original.id,
                  ),
                )
              }
            />,
            <DataGridRowActions.Action
              label="Delete"
              key="delete"
              showInMenu
              icon={<Trash size={18} />}
              onClick={() => setDeleting(params.row.original.id)}
            />,
          ]}
        />
      );
    };

    const priceCell: DataGridColDef<ShippingProfile> = {
      id: 'price',
      accessorFn: (row) => row.areas?.find((a) => a.price)?.price ?? 0,
      header: 'Price',
      meta: {
        flex: 1,
      },
      cell: ({ getValue }) => {
        const value = Number(getValue<number>());

        return (
          <Typography variant="inherit" className="font-semibold">
            {value == 0 && 'Free'}
            {!!value &&
              formatPrice(value, {
                locale: false,
                currency: sellerCurrency,
                shouldRound: false,
              })}
          </Typography>
        );
      },
    };

    const mobilePriceCell: DataGridColDef<ShippingProfile> = {
      ...priceCell,
      header: 'Shipping Price',
    };

    const result: DataGridColDef<ShippingProfile>[] = [
      { accessorKey: 'id', id: 'id' },
      {
        accessorFn: (r) => r.name,
        header: 'Name',
        meta: {
          mobileHideLabel: true,
          mobileColSpan: 2,
          flex: 1,
        },
        cell: (params) => {
          const value = params.getValue<string>();
          const isEverywhere = params.row.original?.areas?.some(
            (a) => a.everyWhere,
          );
          return (
            <>
              <div className="hidden md:block">
                <Typography className="font-semibold" variant="inherit">
                  {value}
                </Typography>
              </div>
              <div className="flex w-full items-center justify-between border-b border-grey-main pb-3 md:hidden">
                <div className="flex items-center gap-2">
                  <Typography
                    className="text-sm/none font-semibold"
                    variant="inherit"
                  >
                    {value}
                  </Typography>
                  <DataGridLabel
                    text={isEverywhere ? 'Everywhere' : 'No Everywhere'}
                    color={isEverywhere ? 'success' : 'warning'}
                  />
                </div>
                <div>{getRowActions(params)}</div>
              </div>
            </>
          );
        },
      },
      {
        accessorFn: (row) =>
          `${row.minProcessingDays}- ${row.maxProcessingDays} days`,
        header: 'Processing Days',
        meta: {
          description: 'Time to process the items before shipping',
          flex: 1,
        },
        cell: ({ getValue }) => (
          <Typography className="font-semibold" variant="inherit">
            {getValue<string>()}
          </Typography>
        ),
      },
      priceCell,
      {
        accessorFn: (row) => row.fromCountry?.name,
        header: 'Shipping from',
        meta: {
          description: 'Country where the items are shipped from',
          flex: 1,
        },
        cell: (params) => {
          const image = params.row.original.fromCountry?.emoji;

          return (
            <div
              className="flex items-center gap-1 font-medium"
              title={params.row.original.fromCountry.name ?? 'Unknown'}
            >
              {image && <span>{image}</span>}
              {params.row.original.fromCountry?.name ?? 'Unknown'}
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.areas.filter((a) => !a.everyWhere),
        header: 'Areas',
        meta: {
          description: 'Areas/countries that have custom settings',
          flex: 1,
        },
        enableSorting: false,
        cell: (params) => {
          const allCountries: Pick<Country, 'name' | 'emoji'>[] = [];

          for (const area of params.row.original.areas) {
            if (area.countries?.length && !area.everyWhere) {
              allCountries.push(...area.countries);
            }
          }

          if (
            !allCountries.length &&
            params.row.original.areas.some((a) => a.everyWhere)
          ) {
            allCountries.push({ name: 'Everywhere', emoji: '🌎' });
          }

          return (
            <div className="flex flex-col gap-1.5 md:py-1">
              {allCountries.map(
                (country) =>
                  country?.emoji && (
                    <div
                      className="flex items-center gap-1 font-medium"
                      key={`${country.name} - ${country.emoji}`}
                    >
                      <span role="img">{country.emoji}</span>
                      {country.name}
                    </div>
                  ),
              )}
            </div>
          );
        },
      },
      {
        id: 'everywhere',
        header: 'Shipping Everywhere',
        meta: {
          description:
            'Indicates if it can send orders to all the available countries around the world',
        },
        size: 200,
        accessorFn: (row) => row.areas.some((a) => a.everyWhere),
        cell: (params) => {
          const value = params.getValue() as boolean;
          const text = (value as boolean) ? 'Yes' : 'No';

          return (
            <DataGridLabel text={text} color={value ? 'success' : 'warning'} />
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        enableSorting: false,
        meta: {
          align: 'center',
          headerAlign: 'center',
        },
        cell: (params) => {
          return getRowActions(params);
        },
      },
    ];

    const mobileColumns: DataGridColDef<ShippingProfile>[] = result
      .filter((c) => c.id !== 'actions' && c.id !== 'everywhere')
      .map((c) => {
        if (c.id === 'price') c = mobilePriceCell;
        return c;
      });

    return { columns: result, mobileColumns };
  }, [push, sellerCurrency]);

  return (
    <>
      <ModalContainer
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
      >
        <ModalCardContainer
          title="Are you sure you want to delete this shipping profile?"
          titleSx={{
            fontSize: '18px',
            textAlign: 'left',
          }}
          minHeight="auto"
        >
          <div className="h-full space-y-6 pt-6">
            <Typography>
              Deleting this shipping profile will remove it from all your <br />
              products
            </Typography>
            <div className="mt-auto flex flex-1 flex-col justify-end gap-x-4 gap-y-2 sm:flex-row">
              <ContainedButton
                fullWidth
                color="error"
                onClick={confirmDelete}
                loading={isLoading}
              >
                Confirm
              </ContainedButton>
              <OutlinedButton onClick={() => setDeleting(null)} fullWidth>
                Cancel
              </OutlinedButton>
            </div>
          </div>
        </ModalCardContainer>
      </ModalContainer>
      <div className="rouned-[10px] shadow-card">
        <div className="flex items-center justify-between px-3 py-6 md:px-6">
          <Typography
            className="text-base/none font-semibold md:text-lg/none"
            component="h4"
          >
            Shipping Profiles
          </Typography>
          <Link
            passHref
            legacyBehavior
            href={routes.SELLER_DASHBOARD.SHIPPING.NEW}
          >
            <Button className="text-base/none font-medium md:text-lg/none">
              Create Shipping Profile
            </Button>
          </Link>
        </div>
        <NewDataTable
          hideToolbar
          columns={columns}
          data={shippingProfiles}
          checkboxSelection={false}
          enableRowSelection={false}
          hideOnMobile
          getRowHeight={() => 'auto'}
          tableHeight={600}
          initialState={{
            sorting: [
              {
                id: 'id',
                desc: true,
              },
            ],
            columnVisibility: {
              id: false,
            },
          }}
        />
        <MobileDataTable
          hideToolbar
          data={shippingProfiles}
          columns={mobileColumns}
          columnNumber={2}
          initialState={{
            sorting: [
              {
                id: 'id',
                desc: true,
              },
            ],
            columnVisibility: {
              id: false,
            },
          }}
          mobileVariant="bordered"
        />
      </div>
    </>
  );
};

export default ShippingProfiles;
