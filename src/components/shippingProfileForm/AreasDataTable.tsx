import useCountries from '@/hooks/queries/useCountries';
import {
  ShippingProfileAreaWithoutId,
  ShippingProfileFormValues,
} from '@/types/shippingProfiles';
import {
  DataGridColDef,
  DataGridRowActions,
  MobileDataTable,
  NewDataTable,
} from '@/ui-kit/tables';
import { Typography as MuiTypography, Box } from '@mui/material';
import { Trash } from '@phosphor-icons/react';
import { useCallback, useMemo } from 'react';
import { UseFormSetValue } from 'react-hook-form';
import { getTableConfirmedAreas } from './utils';
import { styled } from '@mui/material/styles';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import { formatPrice } from '@/utils/currency';
import { Typography } from '@/ui-kit/typography';
import { CellContext } from '@tanstack/react-table';

type Area = ShippingProfileAreaWithoutId;
type FormValues = ShippingProfileFormValues;

const CountryImageContainer = styled(Box)(() => ({
  display: 'flex',
  alignItems: 'center',
  height: '20px',
  width: '20px',
  overflow: 'hidden',
  position: 'relative',
  borderRadius: '50%',
}));

const AreasDataTable = ({
  prefix = '',
  setValue,
  areas,
}: {
  prefix?: string; // There might be a better way to type this
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  setValue: UseFormSetValue<any>;
  areas: FormValues['areas'];
}) => {
  const { countries } = useCountries();
  const currency = useSellerCurrency();

  const tableConfirmedAreas: Area[] = getTableConfirmedAreas(
    areas,
    countries ?? [],
  );

  const handleTrashArea = useCallback(
    (area: Area) => {
      if (area.everyWhere) {
        setValue(`${prefix}areas`, [
          ...areas.filter(
            (a) => a.everyWhere === false || a.confirmed === false,
          ),
        ]);
        return;
      }

      setValue(`${prefix}areas`, [
        ...areas.filter((a) => {
          if (a.countryIds && area.countryIds) {
            return a.countryIds.every((ci) => !area.countryIds?.includes(ci));
          }

          if (a.countries && area.countries) {
            return a.countries.every(
              (c) => !area.countries?.some((ac) => ac.id === c.id),
            );
          }

          return true;
        }),
      ]);
    },
    [areas, prefix, setValue],
  );

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (params: CellContext<Area, unknown>) => {
      return (
        <DataGridRowActions
          actions={[
            <DataGridRowActions.Action
              onClick={() => {
                handleTrashArea(params.row.original);
              }}
              icon={<Trash size={18} />}
              label="trash"
              key="trash"
            />,
          ]}
          {...params}
        />
      );
    };

    let columns: DataGridColDef<Area>[] = [
      {
        accessorKey: 'to',
        header: 'To',
        meta: {
          mobileColSpan: 3,
          flex: 4,
          mobileHideLabel: true,
          mobileCellClassName: 'border-b border-grey-main border-solid pb-3',
        },

        cell: (params) => {
          const countriesData:
            | {
                emoji: string;
                id?: number;
                name?: string;
                everyWhere?: boolean;
              }[]
            | undefined = params.row.original.everyWhere
            ? [{ emoji: '🌎', everyWhere: true }]
            : params.row.original.countries?.map((c) => ({
                id: c?.id,
                name: c?.name,
                emoji: c?.emoji,
              }));

          return (
            <div className="flex w-full items-center justify-between">
              <div className="flex flex-col gap-1.5">
                {countriesData?.map((data) => {
                  const image = data.emoji;

                  return (
                    <div className="flex items-center" key={data.id}>
                      <CountryImageContainer>
                        <span role="img">{image}</span>
                      </CountryImageContainer>

                      <MuiTypography
                        sx={{
                          fontWeight: 400,
                          fontSize: '14px',
                          lineHeight: '18px',
                        }}
                        component="span"
                      >
                        {data.everyWhere
                          ? 'Everywhere else'
                          : data.name ?? 'Without name'}
                      </MuiTypography>
                    </div>
                  );
                })}
              </div>
              <div className="md:hidden">{getRowActions(params)}</div>
            </div>
          );
        },
      },
      {
        accessorFn: (row) => row.carrier,
        header: 'Carrier',
        meta: { flex: 1 },
        cell: ({ getValue }) => (
          <Typography className="font-semibold" variant="inherit">
            {getValue<string>()}
          </Typography>
        ),
      },
      {
        header: 'Cost',
        meta: { flex: 1 },
        accessorFn: (row) => {
          const price = Number(row.price);
          return price > 0 ? price : 'Free';
        },
        cell: ({ getValue }) => {
          const value = getValue<string | number>();

          return (
            <Typography className="font-semibold" variant="inherit">
              {typeof value === 'number'
                ? formatPrice(value, {
                    currency,
                    shouldRound: false,
                  })
                : value}
            </Typography>
          );
        },
      },
      {
        id: 'days',
        meta: {
          flex: 1,
        },
        header: 'Delivery Time',
        accessorFn: (params) => {
          const min = params.minDays;
          const max = params.maxDays;
          return min === max
            ? `${min} ${min === 1 ? 'day' : 'days'}`
            : `${min}-${max} days`;
        },
        cell: ({ getValue }) => (
          <Typography className="font-semibold" variant="inherit">
            {getValue<string>()}
          </Typography>
        ),
      },
      {
        id: 'actions',
        header: 'Actions',
        meta: {
          headerAlign: 'center',
          align: 'center',
          flex: 1,
        },
        cell: (params) => {
          return (
            <DataGridRowActions
              actions={[
                <DataGridRowActions.Action
                  onClick={() => {
                    handleTrashArea(params.row.original);
                  }}
                  icon={<Trash size={18} />}
                  label="trash"
                  key="trash"
                />,
              ]}
              {...params}
            />
          );
        },
      },
    ];

    columns = columns.map((c) => ({ ...c, enableSorting: false }));

    return {
      columns,
      mobileColumns: columns.filter((c) => c.id !== 'actions'),
    };
  }, [handleTrashArea, currency]);

  return (
    <>
      <NewDataTable
        columns={columns}
        hideOnMobile
        data={tableConfirmedAreas}
        hideToolbar
        hideFooter
        enableRowSelection={false}
      />
      <MobileDataTable
        columns={mobileColumns}
        data={tableConfirmedAreas}
        hideToolbar
        columnNumber={3}
        hideFooter
        enableRowSelection={false}
        mobileVariant="bordered"
        borderTopTransparent
      />
    </>
  );
};

export default AreasDataTable;
