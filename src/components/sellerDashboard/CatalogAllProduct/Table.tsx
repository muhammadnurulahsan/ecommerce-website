import Image from 'next/image';
import { Typography } from '@/ui-kit/typography';
import { Pencil, Star, Trash } from '@phosphor-icons/react/dist/ssr';
import { SellerProduct } from '@/types/products';
import { useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import routes from '@/constants/routes';
import useCategories from '@/hooks/queries/useCategories';
import { Category } from '@/types/categories';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import { deleteProduct } from '@/services/API/products';
import DeleteProductDialog from '../DeleteProductDialog';
import { ConditionalWrapper } from '@/ui-kit/containers';
import {
  DataGridRowActions,
  NewDataTable,
  MobileDataTable,
  type DataGridColDef,
  DataGridRowSelection,
  DataGridLabel,
  DataGridProps,
  DataGridColumnFilters,
} from '@/ui-kit/tables';
import { CellContext, OnChangeFn } from '@tanstack/react-table';
import { calculatePrice, formatPrice } from '@/utils/currency';
import { handleRequestError } from '@/lib/request-error';
import { Tooltip } from '@/ui-kit/tooltips';
import { createQueryString } from '@/utils/query';
import { useSellerCurrency } from '@/hooks/queries/useProfile';

const tableTabs = [
  {
    title: 'All Products',
    value: 'all',
  },
  {
    title: 'Published',
    value: 'true',
  },
  {
    title: 'Unpublished',
    value: 'false',
  },
];

const getTabValue = (published: string | null): 'true' | 'false' | 'all' => {
  switch (published?.toString()) {
    case 'true':
      return 'true';
    case 'false':
      return 'false';
    default:
      return 'all';
  }
};

const getPublishedValue = (published: string): boolean => {
  return published === 'true' ? true : false;
};

const columnIds = {
  name: 'Name',
  type: 'Type',
  sku: 'SKU',
  price: 'Price',
  stock: 'Stock',
  published: 'Published',
  rating: 'Rating',
};

export const CatalogAllProductTable = ({
  products,
  onRowSelectionChange,
  rowSelection,
  openRefundPolicyModal,
}: {
  products: SellerProduct[];
  onRowSelectionChange: OnChangeFn<DataGridRowSelection>;
  rowSelection: DataGridRowSelection;
  openRefundPolicyModal: () => void;
}) => {
  const { categories = [] } = useCategories();
  const searchParams = useSearchParams();
  const pathname = usePathname();
  const { push, refresh } = useRouter();
  const sellerCurrency = useSellerCurrency();

  const publishedParam = searchParams.get('published') as ReturnType<
    typeof getTabValue
  > | null;

  const tabsValue = useMemo(() => {
    return getTabValue(publishedParam);
  }, [publishedParam]);

  const [isLoading, setIsLoading] = useState(false);
  const [filters, setFilters] = useState<DataGridColumnFilters>(
    tabsValue === 'all'
      ? []
      : [
          {
            id: columnIds.published,
            value: getPublishedValue(tabsValue),
          },
        ],
  );
  const [deleting, setDeleting] = useState<number[] | null>(null);

  const confirmDelete = useCallback(async () => {
    if (!deleting?.length) return;
    setIsLoading(true);

    try {
      await Promise.all(deleting.map((d) => deleteProduct(d)));
      setDeleting(null);

      if (deleting.length > 1) {
        onRowSelectionChange({});
      }

      refresh();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setIsLoading(false);
    }
  }, [deleting, onRowSelectionChange, refresh]);

  const { columns, mobileColumns } = useMemo(() => {
    const getRowActions = (params: CellContext<SellerProduct, unknown>) => {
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
                  routes.SELLER_DASHBOARD.PRODUCTS.UPDATE(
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
              onClick={() => setDeleting([params.row.original.id])}
            />,
          ]}
        />
      );
    };

    const result: DataGridColDef<SellerProduct>[] = [
      {
        accessorFn: (row) => row.name,
        id: columnIds.name,
        header: 'Name',
        meta: {
          mobileColSpan: 2,
          mobileHideLabel: true,
          flex: 1,
        },
        cell: (params) => {
          const image = params.row.original.images?.[0];
          const calculatedPrice = calculatePrice({
            price: params.row.original.price,
            discount: params.row.original.discount,
          });
          const formattedPrice = formatPrice(calculatedPrice.total, {
            locale: false,
            currency: sellerCurrency,
            shouldRound: true,
          });

          return (
            <div className="flex w-full items-center justify-between gap-1">
              <div className="flex items-center gap-2 md:gap-3">
                {image?.url && (
                  <ConditionalWrapper
                    condition={params.row.original.published}
                    wrapper={(c) => (
                      <Link
                        href={routes.PRODUCTS.INFO(
                          params.row.original.slug,
                          params.row.original.id,
                        )}
                      >
                        {c}
                      </Link>
                    )}
                  >
                    <div className="relative block h-8 w-8 overflow-hidden rounded">
                      <Image
                        src={image?.url}
                        alt={`${image.fileName}-image`}
                        className="object-cover"
                        fill
                        sizes="32px"
                      />
                    </div>
                  </ConditionalWrapper>
                )}
                <div className="flex flex-col gap-3">
                  <Typography
                    className="w-[150px] font-semibold"
                    variant="inherit"
                    noWrap
                    title={params.row.original.name}
                  >
                    {params.row.original.name}
                  </Typography>
                  <Typography
                    className="font-semibold md:hidden"
                    variant="inherit"
                    noWrap
                    title={formattedPrice}
                  >
                    {formattedPrice}
                  </Typography>
                </div>
              </div>
              <div className="md:hidden">{getRowActions(params)}</div>
            </div>
          );
        },
      },
      {
        id: columnIds.type,
        header: 'Type',
        meta: {
          flex: 1,
        },
        accessorFn: (row) => row.category?.name,
        cell: (params) => {
          const parents: Category[] = [];
          let lastCategory: null | Category =
            params.row.original.category ?? null;

          while (lastCategory) {
            parents.unshift(lastCategory);

            if (lastCategory.parentId === null) break;

            lastCategory =
              categories.find(
                (category) => category.id === lastCategory?.parentId,
              ) ?? null;
          }

          return (
            <Tooltip
              title={
                parents.length > 0
                  ? parents.map((p) => p.name).join(' > ')
                  : undefined
              }
            >
              <Typography variant="inherit" component="span">
                {params.row.original.category?.name ?? 'No Category'}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        id: columnIds.price,
        accessorFn: (row) => row.price,
        header: 'Price',
        meta: {
          flex: 1,
          filterVariant: 'range-slider',

          filterRangeSliderProps: {
            min: 0,
            max: 1000,
            step: 50,
            formatValue: (value) =>
              formatPrice(value, {
                locale: false,
                currency: sellerCurrency,
                shouldRound: true,
              }),
          },
        },
        filterFn: 'betweenInclusive',
        cell: (params) => {
          const calculatedPrice = calculatePrice({
            price: params.row.original.price,
            discount: params.row.original.discount,
          });

          return (
            <Tooltip
              title={`Calculated from ${formatPrice(params.row.original.price, {
                currency: sellerCurrency,
                locale: false,
                shouldRound: true,
              })} - ${params.row.original.discount}% (discount)`}
            >
              <Typography
                className="font-semibold"
                variant="inherit"
                component="span"
              >
                {formatPrice(calculatedPrice.total, {
                  currency: sellerCurrency,
                  locale: false,
                  shouldRound: true,
                })}
              </Typography>
            </Tooltip>
          );
        },
      },
      {
        id: columnIds.stock,
        accessorFn: (row) => row.variants?.reduce((acc, v) => acc + v.stock, 0),
        header: 'Stock',
        filterFn: 'betweenInclusive',

        meta: {
          flex: 1,
          filterVariant: 'range-slider',

          filterRangeSliderProps: {
            min: 0,
            max: 100,
            step: 10,
          },
        },

        cell: (params) => {
          const value = params.getValue<number>();
          // const hasVariants = Boolean(
          //   params.row.original.variants?.some((v) => v.values.length),
          // );

          return (
            <Typography variant="inherit">
              <span className={value === 0 ? 'text-error-main' : ''}>
                {value === 0 ? 'Out of stock' : value}
              </span>
              {/* {hasVariants && <>  */}
              {/**/}
              {/* </>} */}
            </Typography>
          );
        },
      },

      {
        id: columnIds.published,
        accessorFn: (row) => row.published,
        header: 'Published',

        meta: {
          flex: 1,
          filterVariant: 'multi-unique-checkbox',
          filterMultiUniqueCheckboxProps: {
            options: [
              {
                label: 'Published',
                value: true,
              },
              {
                label: 'Unpublished',
                value: false,
              },
            ],
          },
        },
        cell: (params) => {
          const value = params.getValue() as boolean;
          const text = value ? 'Yes' : 'No';

          return <DataGridLabel text={text} color="success" />;
        },
      },
      {
        id: columnIds.rating,
        accessorFn: (row) => row.rating,
        header: 'Rating',
        meta: {
          flex: 1,
          filterVariant: 'rating',
        },

        cell: (params) => {
          const hasRating = Boolean(params.row.original.rating);
          return (
            <Tooltip
              title={
                params.row.original.totalReviews
                  ? `Calculated from ${params.row.original.totalReviews} reviews`
                  : 'No reviews yet'
              }
            >
              <DataGridLabel
                text={params.row.original.rating?.toString() || '0'}
                color="warning"
                icon={
                  <Star
                    weight={hasRating ? 'fill' : 'regular'}
                    className={hasRating ? 'text-warning-main' : ''}
                  />
                }
              />
            </Tooltip>
          );
        },
      },
      {
        id: 'actions',
        header: 'Actions',
        cell: (params) => getRowActions(params),
        meta: {
          align: 'center',
          headerAlign: 'right',
          flex: 1,
        },
      },
    ];

    return {
      columns: result,
      mobileColumns: result.filter((c) => c.id !== 'actions'),
    };
  }, [categories, push, sellerCurrency]);

  const selectionActions = useMemo<
    DataGridProps<SellerProduct>['selectionPanelActions']
  >(() => {
    return [
      {
        text: 'Delete',
        startIcon: <Trash size={12} />,
        onClick: (rows) => {
          setDeleting(rows.map((r) => r.original.id));
        },
      },
      {
        text: 'Edit Refund Policies',
        onClick: () => {
          openRefundPolicyModal();
        },
      },
    ];
  }, [openRefundPolicyModal]);

  const onTabChange = useCallback((value: string) => {
    setFilters((prev) => {
      if (value === 'all')
        return [...prev.filter((f) => f.id !== columnIds.published)];

      const newValue = getPublishedValue(value);

      return [
        ...prev.filter((f) => f.id !== columnIds.published),
        {
          id: columnIds.published,
          value: newValue,
        },
      ];
    });
  }, []);

  useEffect(() => {
    const newValue = getTabValue(
      (
        filters.find((f) => f.id === columnIds.published)?.value as boolean
      )?.toString() as string | null,
    );

    if (publishedParam === 'all' && newValue === 'all') return;
    if (publishedParam === newValue) return;

    const url = createQueryString({
      searchParams,
      name: 'published',
      value: newValue === 'all' ? '' : newValue,
      pathname,
    });

    push(url, {
      scroll: false,
    });
  }, [filters, pathname, publishedParam, push, searchParams]);

  return (
    <div className="mb-14 md:mb-24">
      <DeleteProductDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        isLoading={isLoading}
        confirmDelete={() => confirmDelete()}
        productIds={deleting || []}
      />
      <NewDataTable
        tabs={tableTabs}
        tabsValue={tabsValue}
        containerVariant="shadow"
        onTabChange={onTabChange}
        data={products}
        checkboxSelection={true}
        columns={columns}
        hideOnMobile
        tableHeight={600}
        selectionPanelActions={selectionActions}
        rowSelection={rowSelection}
        onRowSelectionChange={onRowSelectionChange}
        columnFilters={filters}
        onColumnFiltersChange={(filters) => {
          setFilters(filters);
        }}
      />
      <MobileDataTable
        tabs={tableTabs}
        tabsValue={tabsValue}
        data={products}
        onTabChange={onTabChange}
        columns={mobileColumns}
        containerVariant="shadow"
        columnNumber={2}
        checkboxSelection={true}
        rowSelection={rowSelection}
        selectionPanelActions={selectionActions}
        onRowSelectionChange={onRowSelectionChange}
        onColumnFiltersChange={(filters) => {
          setFilters(filters);
        }}
        columnFilters={filters}
        initialState={{
          columnVisibility: {
            [columnIds.price]: false,
          },
        }}
      />
    </div>
  );
};
