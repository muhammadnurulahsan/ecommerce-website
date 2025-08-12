import { Grid, Stack, Tab, createFilterOptions } from '@mui/material';
import {
  Controller,
  FormProvider,
  SubmitHandler,
  useForm,
  useFormContext,
  useWatch,
} from 'react-hook-form';
import Link from 'next/link';
import { ContainedButton, OutlinedButton, Button } from '@/ui-kit/buttons';
import { Info, Plus } from '@phosphor-icons/react/dist/ssr';
import routes from '@/constants/routes';
import { FormInput } from '@/ui-kit/inputs';
import { Typography } from '@/ui-kit/typography';
import ControlledFormInput from '../../hookForm/ControlledFormInput';
import { ControlledSwitch } from '../../hookForm/ControlledSwitch';
import ControlledUpload from '../../hookForm/ControlledUpload';
import { FileRejection } from 'react-dropzone';
import { UploadFile } from '../../uploaders/Upload';
import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  DataGridColDef,
  DataGridLabel,
  DataGridRowSelection,
  MobileDataTable,
} from '@/ui-kit/tables';
import { useShippingProfiles } from '@/hooks/queries/useShippingProfiles';
import { ShippingProfile } from '@/types/shippingProfiles';
import { redirectTo } from '@/utils/redirects';
import { usePathname, useRouter } from 'next/navigation';
import { ControlledAutocomplete } from '../../hookForm/ControlledAutocomplete';
import { yupResolver } from '@hookform/resolvers/yup';
import dynamic from 'next/dynamic';
import {
  createProduct,
  deleteProduct,
  updateProduct,
} from '@/services/API/products';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { mutate } from 'swr';
import { SELLER } from '@/constants/api';
import { SellerProduct } from '@/types/products';
import { Country } from '@/types/countries';
import AreasDataTable from '../../shippingProfileForm/AreasDataTable';
import ProcessingTimeSelector from '../../shippingProfileForm/ProcessingTimeSelector';
import ShippingOriginSelector from '../../shippingProfileForm/ShippingOriginSelector';
import { ProfileData } from '@/types/user';
import AssignShippingCountriesModal from '../../shippingProfileForm/AssignShippingCountriesModal';
import { handleUpdateAreas } from '../../shippingProfileForm/utils';
import { calculatePrice, formatPrice } from '@/utils/currency';
import { ControlledAutocompleteCategories } from '../../hookForm/ControlledAutocompleteCategories';
import { useBrands } from '@/hooks/queries/useBrands';
import { useDebounce } from '@/hooks/useDebounce';
import { autocompleteHighlight } from '@/utils/autocomplete-highlight';
import PoliciesList from '../PoliciesList';
import { useReturnPolicies } from '@/hooks/queries/seller/useReturnPolicies';
import { Loader } from '@/ui-kit/adornments';
import { handleRequestError } from '@/lib/request-error';
import { Tooltip } from '@/ui-kit/tooltips';
import ControlledFormCheckbox from '../../hookForm/ControlledFormCheckbox';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import {
  NewUpdateProductFormValues as FormValues,
  NEW_UPDATE_PRODUCT_OPTION_ENUM,
} from './types';
import { TopicText, StyledBox } from './styled';
import { useCurrencySymbol } from './hooks';
import VariantsSection from './VariantsSection';
import { newUpdateProductFormSchema as schema } from './schema';
import {
  getProductHasDefaultVariant,
  sortProductOptionsOrVariants,
} from '@/utils/products';
import { generateRandomId } from '@/utils/random-id';
import { cx } from 'cva';
import { Chip } from '@/ui-kit/chip';
import { TabContext, TabList } from '@mui/lab';
import { useIsMobile } from '@/hooks/useMediaQuery';
import { newUpdateProductSectionIds as sectionHeadingIds } from './constants';
import { useToolbarOffset } from '@/hooks/useToolbarOffset';
import { useIntersectionObserver } from '@/hooks/useIntersectionObserver';
import { Divider } from '@/ui-kit/divider';
import { uniqWith } from '@/utils/specific/uniqWith';

const PolicySettingsModal = dynamic(
  () => import('@/components/modals/sellers/PolicySettingsModal'),
);
const DeleteProductDialog = dynamic(() => import('../DeleteProductDialog'));

const filter = createFilterOptions<FormValues['tags'][number]>();

interface CatalogNewUpdateProductProps {
  isEdit?: boolean;
  product?: SellerProduct;
  profile: ProfileData;
}

// const MainHeading = styled(MuiTypography)(({ theme }) => ({
//   fontStyle: 'normal',
//   fontWeight: '600',
//   fontSize: '24px',
//   marginBottom: '32px',
//   color: theme.palette.text.primary,
//
//   [theme.breakpoints.down('sm')]: {
//     fontSize: '18px',
//     marginBottom: '16px',
//   },
// }));

const MAX_IMAGES_QUANTITY = 10;

const defaultFormShippingAreas = [
  {
    carrier: '',
    price: 0,
    minDays: 0,
    maxDays: 0,
    everyWhere: false,
    confirmed: false,
  },
];

const tabs: {
  id: keyof typeof sectionHeadingIds;
  label: string;
}[] = [
  {
    id: 'product-settings',
    label: 'Product Settings',
  },
  {
    id: 'basic-info',
    label: 'Basic Info',
  },
  {
    id: 'media',
    label: 'Media',
  },
  {
    id: 'pricing',
    label: 'Pricing',
  },
  {
    id: 'inventory',
    label: 'Inventory',
  },
  {
    id: 'shipping',
    label: 'Shipping',
  },
  {
    id: 'variants',
    label: 'Variants',
  },
  {
    id: 'policies',
    label: 'Policies',
  },
];

const CustomShippingSettingsSection = () => {
  const {
    getValues,
    setValue,
    control,
    trigger,
    formState: { defaultValues, errors },
  } = useFormContext<FormValues>();
  const [open, setOpen] = useState(false);
  const [from, to, areas] = useWatch({
    control,
    name: [
      'shippingProfile.minProcessingDays',
      'shippingProfile.maxProcessingDays',
      'shippingProfile.areas',
    ],
  });

  const onClose = useCallback(() => {
    setOpen(false);
  }, []);

  const onOpen = useCallback(() => {
    const lastArea = areas[areas.length - 1];
    if (lastArea?.confirmed === true || lastArea?.id) {
      setValue(
        `shippingProfile.areas.${areas.length}`,
        defaultFormShippingAreas[0],
      );
    } else if (!areas.length) {
      setValue(
        `shippingProfile.areas.${areas.length}`,
        defaultFormShippingAreas[0],
      );
    }

    setOpen(true);
  }, [areas, setValue]);

  const hasAddedAreas = !!areas.filter((a) => a.confirmed).length;

  return (
    <div className={hasAddedAreas ? '' : 'pb-6'}>
      <AssignShippingCountriesModal
        prefix="shippingProfile."
        open={open}
        onClose={onClose}
        areas={areas}
        methods={{
          setValue,
          getValues,
          control,
          trigger,
        }}
      />
      <div className="px-6">
        <div className="flex flex-col gap-4">
          <ProcessingTimeSelector
            prefix="shippingProfile."
            setValue={setValue}
            control={control}
            minDays={from}
            maxDays={to}
            defaultMinDays={defaultValues?.shippingProfile?.minProcessingDays}
          />
          <ShippingOriginSelector prefix="shippingProfile." control={control} />
        </div>

        <div
          className={cx(`mt-4 flex justify-center`, hasAddedAreas && 'mb-4')}
        >
          <Button
            color={errors.shippingProfile?.areas ? 'error' : 'primary'}
            onClick={onOpen}
            endIcon={<Plus size={14} />}
            className="p-0"
          >
            Assign Countries
          </Button>
        </div>
      </div>
      {hasAddedAreas && (
        <div className="px-3 md:px-0">
          <AreasDataTable
            prefix="shippingProfile."
            setValue={setValue}
            areas={areas}
          />
        </div>
      )}
    </div>
  );
};

const PricingSection = ({
  profile,
  product,
}: {
  profile: ProfileData | undefined;
  product: SellerProduct | undefined;
}) => {
  const { control } = useFormContext<FormValues>();
  const [price, onSale, discount] = useWatch({
    control,
    name: ['price', 'onSale', 'discount'],
  });

  const currencySymbol = useCurrencySymbol({ profile, product });
  const discountedPrice = useMemo<number>(() => {
    if (Number.isNaN(price) || price === '') {
      return 0;
    }

    if (!discount) return price;
    if (discount >= 100) return 0;
    if (discount < 0) return price;

    if (!onSale) return price;

    return Math.round(
      calculatePrice({
        price,
        discount,
      }).total,
    );
  }, [price, discount, onSale]);

  return (
    <StyledBox>
      <TopicText id={sectionHeadingIds.pricing}>Pricing</TopicText>
      <div className="flex flex-col gap-4">
        <ControlledFormInput
          type="number"
          id="main-price"
          control={control}
          name="price"
          label="Price"
          placeholder="100.00"
          endAdornment={currencySymbol}
          InputProps={{
            inputProps: {
              min: 0,
              // step: '0.01',
            },
          }}
        />
        <div className="flex flex-col gap-3">
          <ControlledFormCheckbox
            control={control}
            name="onSale"
            label="On Sale"
          />

          {onSale && (
            <div className="grid grid-cols-2 gap-4">
              <ControlledFormInput
                id="discount"
                label="Discount"
                placeholder="20"
                endAdornment={'%'}
                control={control}
                name="discount"
                // disabled={!onSale}
                type="number"
                InputProps={{
                  autoFocus: !!onSale,
                  inputProps: {
                    min: 0,
                  },
                }}
              />

              <FormInput
                id="discount-price"
                label={
                  <div className="flex items-center gap-1">
                    <span>Price</span>
                    <Tooltip
                      title="The price after the discount is applied"
                      disableInteractive
                    >
                      <Info size={12} className="text-text-secondary" />
                    </Tooltip>
                  </div>
                }
                placeholder="20.00"
                endAdornment={currencySymbol}
                InputProps={{
                  readOnly: true,
                  inputProps: {
                    min: 0,
                  },
                }}
                sx={{
                  '& .MuiInputBase-root': {
                    backgroundColor: '#EAECF4',
                  },
                }}
                value={discountedPrice}
              />
            </div>
          )}
        </div>
      </div>
    </StyledBox>
  );
};

const ShippingSection = () => {
  const pathname = usePathname();
  const {
    control,
    setValue,
    formState: { errors },
  } = useFormContext<FormValues>();
  const [profileId, customShippingSettings /* , requiresShipping */] = useWatch(
    {
      control,
      name: [
        'shippingProfileId',
        'customShippingSettings' /* , 'requiresShipping' */,
      ],
    },
  );

  const { isLoading: isLoadingProfiles, shippingProfiles = [] } =
    useShippingProfiles();
  const [rowSelection, setRowSelection] = useState<DataGridRowSelection>({});
  const sellerCurrency = useSellerCurrency();

  const { columns, mobileColumns } = useMemo(() => {
    const mobilePriceCell: DataGridColDef<ShippingProfile> = {
      id: 'price',
      header: 'Shipping Price',
      accessorFn: (row) => row.areas?.find((a) => a.price)?.price ?? 0,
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

    const result: DataGridColDef<ShippingProfile>[] = [
      { accessorKey: 'id', id: 'id' },
      {
        id: 'name',
        accessorFn: (r) => r.name,
        header: 'Name',
        meta: {
          mobileHideLabel: true,
          mobileColSpan: 4,
          flex: 1,
          mobileCellClassName: 'border-b border-grey-main pb-3',
        },
        cell: (params) => {
          const value = params.getValue<string>();
          const isEverywhere = params.row.original?.areas?.some(
            (a) => a.everyWhere,
          );
          return (
            <div className="flex w-full items-center justify-between">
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
            </div>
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
      mobilePriceCell,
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
    ];

    const mobileResult = result.map((c) => {
      const copy = { ...c };
      if (copy.id === 'name') {
        copy.meta = {
          ...copy.meta,
          mobileColSpan: 2,
        };
      }
      return copy;
    });

    return { columns: result, mobileColumns: mobileResult };
  }, [sellerCurrency]);

  useEffect(() => {
    if (profileId && profileId > 1 && Object.keys(rowSelection).length === 0) {
      return setRowSelection({
        [profileId]: true,
      });
    }
  }, [profileId, rowSelection]);

  useEffect(() => {
    const selected = Object.keys(rowSelection).map(Number)?.[0];

    setValue('shippingProfileId', selected ? selected : -1, {
      shouldValidate: true,
      shouldDirty: true,
    });
  }, [rowSelection, setValue]);

  return (
    <StyledBox
      sx={{
        px: 0,
        pb: 0,
      }}
    >
      <div className="px-6">
        <div>
          <TopicText id={sectionHeadingIds.shipping}>Shipping</TopicText>
          {/* <ControlledFormCheckbox */}
          {/*   name="requiresShipping" */}
          {/*   control={control} */}
          {/*   label="This is a physical product" */}
          {/* /> */}
        </div>
        {/* {requiresShipping && ( */}

        <div className="flex flex-wrap justify-between gap-2 pb-3">
          <Typography
            className={`text-sm/normal font-semibold ${
              errors.shippingProfileId?.message ? 'text-error-main' : ''
            }`}
            component="span"
          >
            Select a shipping profile
          </Typography>

          <ControlledSwitch
            id="shippingSettings"
            label="Custom Settings"
            name="customShippingSettings"
            control={control}
          />
        </div>
        <Controller
          name="shippingProfileId"
          control={control}
          render={({ field }) => (
            <div className="relative">
              <input className="sr-only" {...field} />
            </div>
          )}
        />

        {/* )} */}
      </div>
      {/* {requiresShipping && ( */}
      <>
        {!customShippingSettings && (
          <div className="flex flex-col">
            <MobileDataTable
              noPaddingBottom
              data={shippingProfiles}
              columns={mobileColumns}
              enableMultiRowSelection={false}
              showOnlyOnDesktop={false}
              showOnlyOnMobile
              columnNumber={2}
              hideToolbar
              hideFooter
              hideSelectionPanel
              checkboxSelection
              loading={isLoadingProfiles}
              borderTopTransparent
              rowSelection={rowSelection}
              mobileVariant="bordered"
              onRowSelectionChange={(newSelection) => {
                setRowSelection(newSelection);
              }}
              initialState={{
                columnVisibility: {
                  id: false,
                },
              }}
            />

            <MobileDataTable
              noPaddingBottom
              data={shippingProfiles}
              borderTopTransparent
              columns={columns}
              enableMultiRowSelection={false}
              showOnlyOnDesktop
              showOnlyOnMobile={false}
              columnNumber={4}
              hideToolbar
              hideFooter
              hideSelectionPanel
              checkboxSelection
              loading={isLoadingProfiles}
              rowSelection={rowSelection}
              mobileVariant="bordered"
              onRowSelectionChange={(newSelection) => {
                setRowSelection(newSelection);
              }}
              initialState={{
                columnVisibility: {
                  id: false,
                },
              }}
            />

            <div className="px-6 pb-6 pt-3">
              <Link
                passHref
                legacyBehavior
                href={redirectTo(
                  pathname,
                  routes.SELLER_DASHBOARD.SHIPPING.NEW,
                )}
              >
                <Button startIcon={<Plus size={16} />} className="min-h-0 p-0">
                  Create shipping profile
                </Button>
              </Link>
            </div>
          </div>
        )}

        {customShippingSettings && <CustomShippingSettingsSection />}
      </>
      {/* )} */}
    </StyledBox>
  );
};

const PoliciesSection = () => {
  const {
    returnPolicies: policies = [],
    isLoading,
    mutate,
  } = useReturnPolicies();
  const {
    control,
    formState: { errors },
  } = useFormContext<FormValues>();
  const returnPolicyId = useWatch({
    control,
    name: 'returnPolicyId',
  });

  const [openAdd, setOpenAdd] = useState(false);

  const handleAdd = useCallback(() => {
    setOpenAdd(true);
  }, []);

  return (
    <StyledBox>
      <TopicText id={sectionHeadingIds.policies} className="mb-1">
        Policies
      </TopicText>

      <Typography
        className={`mb-4  text-sm/normal font-semibold ${
          errors.returnPolicyId?.message ||
          !returnPolicyId ||
          returnPolicyId === -1
            ? 'text-error-main'
            : ''
        }`}
      >
        Select a policy or create a new one
      </Typography>
      {isLoading && (
        <div className="my-6 flex items-center justify-center">
          <Loader size={28} />
        </div>
      )}
      {!isLoading && !!policies.length && (
        <Controller
          control={control}
          name="returnPolicyId"
          render={({ /* fieldState: { error }, */ field }) => (
            <>
              <div className="flex flex-col gap-3">
                <PoliciesList
                  policies={policies}
                  variant="select"
                  handleSelect={(id) => {
                    field.onChange(id);
                  }}
                  inputRef={field.ref}
                  selectedPolicy={field.value}
                />
                {/* {error?.message && ( */}
                {/*   <MuiTypography component="span" color="error"> */}
                {/*     {error.message} */}
                {/*   </MuiTypography> */}
                {/* )} */}
              </div>
            </>
          )}
        />
      )}
      {!isLoading && !policies.length && (
        <PoliciesList.NoResults iconSize="normal" onClickAdd={handleAdd} />
      )}
      {!isLoading && !!policies.length && (
        <div className="pt-3">
          <Button
            startIcon={<Plus size={16} />}
            onClick={handleAdd}
            className="min-h-0 p-0"
          >
            Create return and refund policy
          </Button>
        </div>
      )}

      <PolicySettingsModal
        open={openAdd}
        onClose={() => setOpenAdd(false)}
        onSuccess={() => {
          mutate();
        }}
      />
    </StyledBox>
  );
};

const SubmitButton = () => {
  const { isLoading: isLoadingProfiles } = useShippingProfiles();
  const {
    formState: { isSubmitting },
  } = useFormContext<FormValues>();

  const isLoading = isSubmitting || isLoadingProfiles;

  return (
    <ContainedButton
      size="large"
      className="w-full max-w-full sm:max-w-[120px]"
      type="submit"
      loading={isLoading}
    >
      Save
    </ContainedButton>
  );
};

const BrandSelector = () => {
  const { control, setValue } = useFormContext<FormValues>();
  const brand = useWatch({
    name: 'brand',
    control,
  });
  const [inputValue, setInputValue] = useState('');
  const debouncedInputValue = useDebounce(inputValue, 500);
  const { brands, isLoading, isValidating } = useBrands({
    name: debouncedInputValue || undefined,
    limit: 50,
  });

  useEffect(() => {
    if (brand === inputValue) return;
    setInputValue(brand || '');
  }, [brand, inputValue]);

  return (
    <ControlledAutocomplete
      inputValue={inputValue}
      onInputChange={(_, value) => {
        setInputValue(value);
        setValue('brand', value);
      }}
      options={brands?.results.map((b) => b.name) || []}
      loading={isLoading || isValidating}
      isOptionEqualToValue={(option, value) => option === value}
      filterOptions={(x) => x}
      handleHomeEndKeys
      control={control}
      selectOnFocus
      clearOnBlur
      name="brand"
      label="Brand"
      placeholder="Select a brand"
      // helperText="Select a brand or type a new one"
      freeSolo
      renderOption={(props, option) => {
        const parts = autocompleteHighlight(option, debouncedInputValue);

        return (
          <li {...props}>
            <div>
              {parts.map((part, index) => (
                <span
                  key={index}
                  style={{
                    fontWeight: part.highlight ? 700 : 400,
                  }}
                >
                  {part.text}
                </span>
              ))}
            </div>
          </li>
        );
      }}
    />
  );
};

const InventorySection = ({ isEdit }: { isEdit: boolean | undefined }) => {
  const { control } = useFormContext<FormValues>();
  const [hasSkuOrBarcode, variants] = useWatch({
    name: ['hasSkuOrBarcode', 'variants'],
    control,
  });

  if (variants.some((v) => v.values.length) && isEdit) {
    return null;
  }

  return (
    <StyledBox>
      <TopicText id={sectionHeadingIds.inventory}>Inventory</TopicText>
      <ControlledFormInput
        id="stock"
        label="Stock"
        placeholder="1"
        name="stock"
        type="number"
        control={control}
        InputProps={{
          inputProps: {
            min: 0,
          },
        }}
      />
      <div className="mt-4 flex flex-col gap-3">
        <ControlledFormCheckbox
          label="This product has a SKU or barcode"
          control={control}
          name="hasSkuOrBarcode"
        />
        {hasSkuOrBarcode && (
          <div className="grid gap-4 md:grid-cols-2">
            <ControlledFormInput
              id="sku"
              name="sku"
              control={control}
              label="SKU (Stock Keeping Unit)"
              placeholder="000000000000"
            />

            <ControlledFormInput
              id="barCode"
              name="barCode"
              control={control}
              label="Barcode (ISBN, UPC, GTIN, etc.)"
              placeholder="000000000000"
            />
          </div>
        )}
      </div>
    </StyledBox>
  );
};

const DeleteProductButton = ({
  product,
}: {
  product: Exclude<CatalogNewUpdateProductProps['product'], undefined>;
}) => {
  const [isLoadingDelete, setIsLoadingDelete] = useState(false);
  const [deleting, setDeleting] = useState<number | null>(null);
  const { push, refresh } = useRouter();

  const confirmDelete = useCallback(async () => {
    if (!deleting) return;
    setIsLoadingDelete(true);

    try {
      await deleteProduct(deleting);
      setDeleting(null);
      push(routes.SELLER_DASHBOARD.PRODUCTS.LIST);
      refresh();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setIsLoadingDelete(false);
    }
  }, [deleting, push, refresh]);

  return (
    <>
      <DeleteProductDialog
        open={Boolean(deleting)}
        isLoading={isLoadingDelete}
        onClose={() => setDeleting(null)}
        confirmDelete={confirmDelete}
        productIds={deleting ? [deleting] : []}
      />
      <Button
        size="large"
        color="error"
        className="w-full max-w-full sm:max-w-[120px]"
        onClick={() => setDeleting(product.id)}
      >
        Delete
      </Button>
    </>
  );
};

const MobileTabsContent = () => {
  const [value, setValue] = useState(tabs[0].id);
  const toolbarOffset = useToolbarOffset(2);
  const [refs, entries] = useIntersectionObserver(
    {
      threshold: 0.9,
      rootMargin: `-${toolbarOffset + 24}px 0% -70% 0%`, // the -80% makes the "magic"
    },
    {
      multiple: true,
    },
  );

  useEffect(() => {
    const elements = tabs
      .map((tab) => {
        const element = document.getElementById(tab.id);
        return element;
      })
      .filter((e): e is HTMLElement => !!e);
    refs(elements);
  }, [refs]);

  useEffect(() => {
    if (!entries) return;
    const intercepting = entries?.find((e) => e.isIntersecting);
    if (!intercepting) return;
    setValue(intercepting?.target.id);
  }, [entries]);

  return (
    <div className="under-toolbar sticky z-10 bg-white">
      <TabContext value={value}>
        <TabList
          onChange={(_, newValue) => {
            const element = document.getElementById(newValue);
            if (!element) return;

            window.scrollTo({
              top:
                element.getBoundingClientRect().top +
                window.scrollY -
                toolbarOffset -
                (24 + 16),
              behavior: 'smooth',
            });
          }}
          aria-label="Tabs"
          variant="scrollable"
          className="mb-6"
        >
          {tabs.map((t) => (
            <Tab key={t.id} label={t.label} value={t.id} className="p-0" />
          ))}
        </TabList>
      </TabContext>
    </div>
  );
};

const MobileTabs = () => {
  const isMobile = useIsMobile();

  if (!isMobile) return null;

  return <MobileTabsContent />;
};

const CatalogNewUpdateProduct = ({
  isEdit,
  product,
  profile,
}: CatalogNewUpdateProductProps) => {
  const defaultValues: FormValues = useMemo(
    () => ({
      name: '',
      price: '',
      description: '',
      stock: '',
      published: true,
      discount: '',
      onSale: false,
      sku: '',
      barCode: '',
      categoryId: -1,
      shippingProfileId: -1,
      customShippingSettings: false,
      returnPolicyId: -1,
      shippingProfile: {
        minProcessingDays: -1,
        maxProcessingDays: -1,
        countryId: profile?.store?.country.id ?? -1,
        areas: defaultFormShippingAreas,
      },
      options: [],
      variants: [],
      hasSkuOrBarcode: false,
      requiresShipping: false,
      tags: [],
      images: [],
      deleteImages: [],
      addImages: [],
      brand: '',
    }),
    [profile?.store?.country.id],
  );
  const defaultVariant = useMemo<
    Exclude<SellerProduct['variants'], undefined>[0] | undefined
  >(() => {
    if (!isEdit || !product?.variants) return;
    if (getProductHasDefaultVariant(product.variants))
      return product.variants?.[0];
  }, [isEdit, product]);

  const methods = useForm<FormValues>({
    mode: isEdit ? 'all' : undefined, //  we make sure to update errors on every change
    defaultValues: {
      ...defaultValues,
      ...(isEdit &&
        product && {
          name: product.name,
          description: product.description,
          stock: defaultVariant?.stock || '',
          discount: product.discount ? product.discount : '',
          onSale: Boolean(product.discount),
          sku: defaultVariant?.sku || '',
          brand: product.brand || '',
          categoryId: product?.category?.id,
          shippingProfileId: product?.shippingProfile?.id,
          customShippingSettings: Boolean(
            product?.shippingProfile?.forOneProduct,
          ),
          returnPolicyId: product?.returnPolicy?.id,
          shippingProfile: product?.shippingProfile?.forOneProduct
            ? {
                minProcessingDays: product?.shippingProfile.minProcessingDays,
                maxProcessingDays: product?.shippingProfile.maxProcessingDays,
                countryId: product?.shippingProfile.fromCountry?.id,
                areas: product?.shippingProfile.areas,
              }
            : defaultValues.shippingProfile,

          tags: product.tags.map((t) => ({
            inputValue: undefined,
            value: t,
          })),
          published: product.published,
          price: product.price,
          images: product.images.map((i) => {
            const image: UploadFile = { preview: i.url, name: i.fileName };
            return image;
          }),

          hasSkuOrBarcode: Boolean(
            defaultVariant?.sku || defaultVariant?.barCode,
          ),

          options: defaultVariant
            ? []
            : sortProductOptionsOrVariants(product?.options || [])?.map(
                (o) =>
                  ({
                    dbId: o.id,

                    clientId: generateRandomId(),
                    isEditing: false,
                    values: o.values.map((v) => ({
                      value: v,
                      clientId: generateRandomId(),
                    })),
                    name: o.name as NEW_UPDATE_PRODUCT_OPTION_ENUM,
                  }) satisfies FormValues['options'][0],
              ) || [],

          variants: defaultVariant
            ? []
            : sortProductOptionsOrVariants(product?.variants || [])?.map(
                (v) =>
                  ({
                    barCode: v?.barCode,
                    sku: v?.sku,
                    stock: v?.stock,
                    values: v.values.map((v) => ({
                      value: v,
                    })),
                    dbId: v.id,
                    price: v.price,
                    title: v.title,
                    clientId: generateRandomId(),
                    deletedOnCreation: undefined,
                  }) satisfies FormValues['variants'][0],
              ) || [],
        }),
    },
    resolver: yupResolver(
      schema({
        isEdit: !!isEdit,
      }),
    ),
  });

  const { control, setValue, setError, getValues, handleSubmit, trigger } =
    methods;

  const { push, refresh } = useRouter();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      if (isEdit && !product) return;

      if (data.customShippingSettings === false) {
        delete data.shippingProfile;
      } else if (
        Boolean(product?.shippingProfile?.forOneProduct === false || !isEdit) &&
        data.customShippingSettings
      ) {
        delete data.shippingProfileId;
      }

      if (!isEdit) {
        await createProduct({
          name: data.name,
          tags: data.tags.map((t) => t.value),
          categoryId: data.categoryId,
          description: data.description,
          brand: data.brand,
          sku: data.hasSkuOrBarcode ? data.sku : '',
          barCode: data.hasSkuOrBarcode ? data.barCode : '',
          discount: data.discount === '' || !data.onSale ? 0 : data.discount,
          images: data.images as File[],
          price: Number(data.price),
          stock: Number(data.stock),
          published: data.published,
          shippingProfileId: data.shippingProfileId,
          shippingProfile: data?.shippingProfile,
          returnPolicyId: data.returnPolicyId,
          options: data.options.map((v) => ({
            id: v.dbId || undefined,
            name: v.name,
            values: v.values.map((v) => v.value).filter((v) => !!v),
          })),

          variants: data.variants.map((v) => ({
            id: v.dbId || undefined,
            stock: v.stock,
            values: v.values.map((v) => v.value),
            sku: v.sku,
            barCode: v.barCode,
            price: v.price,
          })),
        });

        showSuccessSnackbar('Product created successfully');
      }

      if (isEdit && product) {
        // INFO: when updating the already added custom shipping profile
        // we don't have countryIds, causing it to send an error
        // to avoid this we set them here:
        if (
          data.shippingProfileId &&
          data.customShippingSettings &&
          data.shippingProfile?.areas
        ) {
          data.shippingProfile.areas = data.shippingProfile.areas.map((a) => {
            if (a.countryIds?.length) {
              return a;
            }

            return { ...a, countryIds: a.countries?.map((c) => c.id) || [] };
          });
        }

        await updateProduct(product.id, {
          name: data.name,
          tags: data.tags.map((t) => t.value),
          categoryId: data.categoryId,
          description: data.description,
          sku: data.hasSkuOrBarcode ? data.sku : '',
          barCode: data.hasSkuOrBarcode ? data.barCode : '',
          discount: data.discount === '' || !data.onSale ? 0 : data.discount,
          images: data.addImages as File[],
          price: data.price || undefined,
          published: data.published,
          shippingProfileId: data.shippingProfileId,
          shippingProfile: data.shippingProfile,
          stock: data.stock || undefined,
          deleteImages: data.deleteImages,
          returnPolicyId: data.returnPolicyId,
          options: data.options.map((v) => ({
            id: v.dbId || undefined,
            name: v.name,
            values: v.values.map((v) => v.value).filter((v) => !!v),
          })),

          variants: data.variants.map((v) => ({
            id: v.dbId || undefined,
            stock: v.stock,
            values: v.values.map((v) => v.value),
            sku: v.sku,
            barCode: v.barCode,
            price: v.price,
          })),
        });

        // Due to the fact that the route to update the product doesn't update the areas
        // be will make it here
        if (
          data?.shippingProfileId &&
          data.customShippingSettings &&
          data?.shippingProfile?.areas
        ) {
          await handleUpdateAreas(
            data.shippingProfileId,
            data.shippingProfile.areas,
            product.shippingProfile?.areas ?? [],
          );
        }

        showSuccessSnackbar('Product updated successfully');
      }

      await mutate(SELLER.PRODUCTS.LIST);
      push(routes.SELLER_DASHBOARD.PRODUCTS.LIST);
      refresh();
    } catch (e) {
      handleRequestError(e);
    }
  };

  const onDropImage = (
    acceptedFiles: File[],
    rejectedFiles: FileRejection[],
  ) => {
    const files = getValues('images');

    for (const file of Array.from(acceptedFiles)) {
      if (!file.type.includes('image')) {
        setError('images', {
          type: 'manual',
          message: 'Only images are allowed',
        });
        setValue('images', []);
        return;
      }
    }

    const newFiles: UploadFile[] = acceptedFiles.map((file) =>
      Object.assign(file, {
        preview: URL.createObjectURL(file),
      }),
    );

    const totalFiles = [...(files ?? []), ...newFiles] as UploadFile[];

    if (
      rejectedFiles.length > MAX_IMAGES_QUANTITY ||
      totalFiles.length > MAX_IMAGES_QUANTITY
    ) {
      return setError('images', {
        type: 'manual',
        message: `You can't upload more than ${MAX_IMAGES_QUANTITY} images`,
      });
    }

    setValue('images', totalFiles, {
      shouldValidate: true,
    });

    if (isEdit) {
      setValue('addImages', newFiles, {
        shouldValidate: true,
      });
    }
  };

  // useEffect(() => {
  //   if (errors.shippingProfileId && customShippingSettings) {
  //     trigger('shippingProfileId');
  //   }
  //   if (errors.shippingProfile && !customShippingSettings) {
  //     trigger('shippingProfile');
  //   }
  // }, [
  //   customShippingSettings,
  //   errors.shippingProfile,
  //   errors.shippingProfileId,
  //   trigger,
  // ]);

  useEffect(() => {
    if (isEdit) {
      trigger();
    }
  }, [isEdit, trigger]);

  return (
    <FormProvider {...methods}>
      <MobileTabs />
      <form
        onSubmit={handleSubmit(onSubmit, (errors) => console.error(errors))}
      >
        {/* {isEdit && product?.name && <MainHeading>{product.name}</MainHeading>} */}
        <Grid
          container
          direction={{
            xs: 'column-reverse',
            lg: 'row',
          }}
          spacing={{
            sm: '16px',
            md: '16px',
            lg: '30px',
          }}
          justifyContent="space-between"
        >
          <Grid xs sm={7} lg={8} item>
            <StyledBox>
              <TopicText id={sectionHeadingIds['basic-info']}>
                Basic Information
              </TopicText>
              <div className="space-y-4">
                <ControlledFormInput
                  id="productName"
                  name="name"
                  control={control}
                  label="Name"
                  type="text"
                  multiline
                  placeholder="Enter name"
                />
                <ControlledFormInput
                  id="description"
                  control={control}
                  name="description"
                  label="Description"
                  type="text"
                  minRows={7}
                  multiline
                  placeholder="Enter description"
                />
              </div>
            </StyledBox>
            <StyledBox>
              <TopicText id={sectionHeadingIds.media}>Media</TopicText>
              <ControlledUpload
                multiple
                control={control}
                name="images"
                description="Up to 10 images in format PNG, JPG"
                thumbnail
                onDrop={onDropImage}
                onRemove={(file) => {
                  const images = getValues('images');

                  if (isEdit) {
                    const deleteImages = getValues('deleteImages');
                    const addImages = getValues('addImages');
                    const imgToDelete = product?.images.find(
                      (i) => i.fileName === file.name,
                    );

                    if (imgToDelete) {
                      setValue('deleteImages', [
                        ...deleteImages,
                        imgToDelete.id,
                      ]);
                    }

                    if (addImages.length) {
                      setValue(
                        'addImages',
                        addImages.filter((f) => f.name !== file.name),
                      );
                    }

                    if (imgToDelete || addImages.length) {
                      setValue(
                        'images',
                        images.filter((f) => f.name !== file.name),
                      );
                    }

                    return;
                  }

                  if (images) {
                    setValue('images', images?.filter((f) => f != file) ?? []);
                  }
                }}
              />
            </StyledBox>
            <PricingSection profile={profile} product={product} />
            <InventorySection isEdit={isEdit} />
            <ShippingSection />
            <VariantsSection
              profile={profile}
              product={product}
              isEdit={isEdit}
            />
            <PoliciesSection />
          </Grid>
          <Grid item xs={12} sm={5} lg={4}>
            <StyledBox
              sx={{
                position: 'sticky',
                top: 0,
              }}
            >
              <TopicText id={sectionHeadingIds['product-settings']}>
                Product Settings
              </TopicText>
              <Stack spacing={2}>
                <div>
                  <ControlledSwitch
                    label="Active Status"
                    id="published"
                    name="published"
                    control={control}
                  />
                </div>
                <ControlledAutocompleteCategories
                  name="categoryId"
                  control={control}
                  label="Category"
                  placeholder="Select a category"
                />
                <BrandSelector />
                <Controller
                  control={control}
                  name="tags"
                  render={({ field }) => (
                    <div className="flex flex-col gap-2">
                      <ControlledAutocomplete
                        id="tags"
                        options={
                          [] satisfies FormValues['tags'] as FormValues['tags']
                        }
                        freeSolo
                        control={control}
                        placeholder="Add tags"
                        label="Tags"
                        name="tags"
                        multiple
                        renderTags={() => null}
                        selectOnFocus
                        clearOnBlur
                        handleHomeEndKeys
                        getOptionLabel={(option) =>
                          typeof option === 'string' ? option : option.value
                        }
                        isOptionEqualToValue={(option, value) =>
                          option.value === value.value
                        }
                        onChange={(_, value) => {
                          const newValues: Exclude<
                            (typeof value)[number],
                            string
                          >[] = value.map((v) => {
                            if (typeof v === 'string') {
                              return {
                                value: v,
                                inputValue: undefined,
                              };
                            } else if (v.inputValue) {
                              return {
                                value: v.inputValue,
                                inputValue: undefined,
                              };
                            } else {
                              return v;
                            }
                          });

                          field.onChange(
                            uniqWith(newValues, (a, b) => a.value === b.value),
                          );
                        }}
                        filterOptions={(options, params) => {
                          const filtered = filter(options, params);

                          const { inputValue } = params;
                          // Suggest the creation of a new value
                          const isExisting =
                            options.some(
                              (option) => inputValue === option.value,
                            ) ||
                            field.value?.some((v) => v.value === inputValue);

                          if (inputValue !== '' && !isExisting) {
                            filtered.unshift({
                              inputValue,
                              value: `Add ${inputValue}`,
                            });
                          }

                          return filtered;
                        }}
                        renderOption={(props, option, state) => {
                          const isAdding = !!state.inputValue;
                          const amIAdding = !!option.inputValue;
                          return (
                            <li {...props}>
                              <div className={'flex w-full flex-col gap-3'}>
                                {isAdding && state.index === 1 && (
                                  <Divider flexItem />
                                )}
                                <div
                                  className={cx(
                                    'flex w-full gap-2',
                                    amIAdding && 'text-primary-main',
                                  )}
                                >
                                  {amIAdding && (
                                    <Plus weight="bold" size={14} />
                                  )}
                                  {option.value}
                                </div>
                              </div>
                            </li>
                          );
                        }}
                      />
                      {!!field.value?.length && (
                        <div className="flex flex-wrap gap-2">
                          {field.value.map((v) => (
                            <Chip
                              label={v.value}
                              key={v.value}
                              onDelete={() => {
                                field.onChange(
                                  field.value.filter((t) => t !== v),
                                );
                              }}
                            />
                          ))}
                        </div>
                      )}
                    </div>
                  )}
                />
              </Stack>
            </StyledBox>
          </Grid>
        </Grid>
        <StyledBox>
          <div className="flex flex-col-reverse flex-wrap justify-between gap-5 md:flex-row">
            {isEdit && product?.id && <DeleteProductButton product={product} />}
            <div className="flex flex-1 flex-col-reverse items-center justify-end gap-5 md:flex-row">
              <Link
                passHref
                href={routes.SELLER_DASHBOARD.PRODUCTS.LIST}
                legacyBehavior
              >
                <OutlinedButton
                  size="large"
                  className="w-full max-w-full sm:max-w-[120px]"
                  type="submit"
                >
                  Back
                </OutlinedButton>
              </Link>
              <SubmitButton />
            </div>
          </div>
        </StyledBox>
      </form>
    </FormProvider>
  );
};

export default CatalogNewUpdateProduct;
