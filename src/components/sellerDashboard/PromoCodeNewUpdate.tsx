'use client';
import ControlledFormInput from '@/components/hookForm/ControlledFormInput';
import { ContainedButton } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';
import { ReactNode } from 'react';
import {
  Control,
  SubmitHandler,
  UseFormSetValue,
  useForm,
  useWatch,
} from 'react-hook-form';
import dayjs from 'dayjs';
import { ControlledSwitch } from '@/components/hookForm/ControlledSwitch';
import { ControlledFormRadio } from '@/components/hookForm/ControlledFormRadio';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { ControlledAutocomplete } from '@/components/hookForm/ControlledAutocomplete';
import { useSellerProducts } from '@/hooks/queries/seller/useSellerProducts';
import Image from 'next/image';
import { Product } from '@/types/products';
import { formatPrice } from '@/utils/currency';
import { useRouter } from 'next/navigation';
import routes from '@/constants/routes';
import {
  createPromoCode,
  updatePromoCode,
} from '@/services/API/seller/promo-codes';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { PromotionalCode } from '@/types/promotional-code';
import { handleRequestError } from '@/lib/request-error';
import { Chip } from '@/ui-kit/chip';

type DiscountType = 'FIXED' | 'PERCENTAGE';

interface FormValues {
  name: string;
  code: string;
  type: DiscountType;
  discount: number;
  validFromDate: string;
  validFromTime: string;
  validUntilDate: string | null;
  validUntilTime: string;
  addEndDate: boolean;
  products: Product[];
}

const minDateFormatted = dayjs().format('YYYY-MM-DD');

const SectionTitle = ({ children }: { children: ReactNode }) => {
  return (
    <Typography className="mb-4 text-lg font-semibold text-text-primary">
      {children}
    </Typography>
  );
};

const DiscountTypeAndValue = ({
  control,
}: {
  control: Control<FormValues>;
}) => {
  const type = useWatch<FormValues, 'type'>({
    control,
    name: 'type',
  });
  const sellerCurrency = useSellerCurrency();

  return (
    <div className="space-y-4">
      <ControlledFormRadio
        control={control}
        name="type"
        options={[
          {
            label: 'Percentage',
            value: 'PERCENTAGE' satisfies DiscountType,
          },
          {
            label: 'Fixed Amount',
            value: 'FIXED' satisfies DiscountType,
          },
        ]}
        getAfterInputContent={(option) => {
          return (
            <div className="min-w-[100px] !flex-1">
              <ControlledFormInput
                name="discount"
                label="Discount Value"
                hideLabel
                control={control}
                placeholder="0"
                type="number"
                InputProps={{
                  inputProps: {
                    min: 0,
                    max: option.value === 'FIXED' ? undefined : 100,
                  },
                }}
                disabled={type !== option.value}
                endAdornment={option.value === 'FIXED' ? sellerCurrency : '%'}
              />
            </div>
          );
        }}
        slotProps={{
          root: { className: 'w-full' },
          radioInputContainer: {
            className:
              'flex items-center flex-1 gap-4 justify-between md:justify-start [&>*]:flex-1 md:[&>*]:flex-none',
          },
        }}
        row
        label="Discount Type"
        hideLabel
      />
    </div>
  );
};

const EndDate = ({ control }: { control: Control<FormValues> }) => {
  const [endDate, validFromDate] = useWatch<
    FormValues,
    ['addEndDate', 'validFromDate']
  >({
    control,
    name: ['addEndDate', 'validFromDate'],
  });

  if (!endDate) return;

  return (
    <div className="grid grid-cols-2 gap-4 md:gap-6">
      <ControlledFormInput
        control={control}
        name="validUntilDate"
        label="End Date"
        type="date"
        InputProps={{
          inputProps: {
            min: validFromDate
              ? dayjs(validFromDate).format('YYYY-MM-DD')
              : minDateFormatted,
          },
        }}
      />
      <ControlledFormInput
        control={control}
        name="validUntilTime"
        label="End Hour"
        type="time"
      />
    </div>
  );
};

const SelectProducts = ({
  control,
  setValue,
}: {
  control: Control<FormValues>;
  setValue: UseFormSetValue<FormValues>;
}) => {
  const { products, isLoading } = useSellerProducts();
  const formProducts = useWatch<FormValues, 'products'>({
    control,
    name: 'products',
  });

  return (
    <div>
      <ControlledAutocomplete
        options={products || []}
        name="products"
        loading={isLoading}
        label="Add the products for the discount"
        control={control}
        placeholder="Select Products"
        getOptionLabel={(option) =>
          typeof option === 'object' ? option.name : option
        }
        isOptionEqualToValue={(option, value) =>
          typeof value === 'object'
            ? option.id === value?.id
            : option.id === value
        }
        renderTags={() => null}
        multiple
        renderOption={(props, option) => (
          <li {...props}>
            <div className="flex max-w-full items-center justify-center gap-2">
              {option.images?.length ? (
                <Image
                  src={option.images[0].url}
                  alt={option.name}
                  width={20}
                  height={20}
                />
              ) : null}
              <span className="overflow-hidden text-ellipsis whitespace-nowrap">
                {option.name}
              </span>
              <span className="font-semibold">
                {formatPrice(option.price, {
                  currency: option.currency,
                  shouldRound: true,
                })}
              </span>
            </div>
          </li>
        )}
      />
      {!!formProducts.length && (
        <div className="mt-4 flex flex-wrap items-center gap-2">
          {formProducts.map((p) => (
            <Chip
              key={p.id}
              label={p.name}
              onDelete={() => {
                setValue(
                  'products',
                  formProducts.filter((product) => product.id !== p.id),
                );
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
};

const formSchema = yup.object({
  name: yup.string().required('Enter a name'),
  code: yup
    .string()
    .required('Enter a code')
    .matches(/^[a-zA-Z0-9]+$/, 'It can only contain letters and numbers'),
  discount: yup
    .number()
    .required('Enter a discount value')
    .typeError('Enter a valid number')
    .when('type', {
      is: (type: DiscountType) => type === 'PERCENTAGE',
      then: (s) =>
        s
          .min(1, 'It must be between 1 and 99')
          .max(99, 'It must be between 1 and 99')
          .integer('It must be an integer'),
      otherwise: (s) =>
        s
          .min(1, 'It must be greater or equal to 0')
          .integer('It must be an integer'),
    }),
  type: yup
    .string()
    .oneOf(['FIXED', 'PERCENTAGE'] satisfies DiscountType[])
    .required('Select a discount type'),
  addEndDate: yup.boolean(),
  validFromDate: yup
    .date()
    .required('Enter a start date')
    .typeError('Enter a valid date'),
  validFromTime: yup.string().required('Enter a start time'),
  validUntilDate: yup.date().when('addEndDate', {
    is: (addEndDate: boolean) => addEndDate,
    then: (s) =>
      s
        .required('Enter an end date')
        .typeError('Enter a valid date')
        .min(yup.ref('validFromDate'), 'End date must be after start date'),
    otherwise: (s) => s.nullable(),
  }),
  validUntilTime: yup.string().when('addEndDate', {
    is: (addEndDate: boolean) => addEndDate,
    then: (s) => s.required('Enter an end time'),
  }),
  products: yup
    .array()
    .of(yup.object().required('Select a product'))
    .min(1, 'Select at least one product'),
});

const getValidFromOrUntilDate = ({
  date,
  time,
}: {
  date: string;
  time: string;
}) => {
  const dayDate = dayjs(date).format('YYYY-MM-DD');
  return dayjs(`${dayDate}T${time}`).toDate();
};

const defaultValues: FormValues = {
  name: '',
  type: 'PERCENTAGE',
  code: '',
  discount: 0,
  validFromDate: '',
  validFromTime: '',
  validUntilDate: null, // '' won't work properly with yup
  validUntilTime: '',
  addEndDate: false,
  products: [],
};

const PromoCodeNewUpdate = ({
  isEdit,
  promoCode,
}:
  | { isEdit?: false; promoCode?: undefined }
  | {
      isEdit?: true;
      promoCode: PromotionalCode;
    }) => {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    setValue,
  } = useForm<FormValues>({
    defaultValues: {
      ...defaultValues,

      ...(isEdit &&
        ({
          name: promoCode?.name,
          type: promoCode?.type,
          discount: promoCode?.discount,
          code: promoCode?.code,
          products: promoCode?.products || [],
          addEndDate: !!promoCode?.valid_until,
          validFromDate: dayjs(promoCode?.valid_from).isValid()
            ? dayjs(promoCode?.valid_from).format('YYYY-MM-DD')
            : defaultValues.validFromDate,
          validFromTime: dayjs(promoCode?.valid_from).isValid()
            ? dayjs(promoCode?.valid_from).format('HH:mm')
            : defaultValues.validFromTime,
          validUntilDate: dayjs(promoCode?.valid_until).isValid()
            ? dayjs(promoCode?.valid_until).format('YYYY-MM-DD')
            : defaultValues.validUntilDate,
          validUntilTime: dayjs(promoCode?.valid_until).isValid()
            ? dayjs(promoCode?.valid_until).format('HH:mm')
            : defaultValues.validUntilTime,
        } satisfies FormValues)),
    },
    resolver: yupResolver(formSchema),
  });
  const { push, refresh } = useRouter();

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      const validFrom = getValidFromOrUntilDate({
        date: data.validFromDate,
        time: data.validFromTime,
      });

      const validUntil =
        data.addEndDate && data.validUntilDate
          ? getValidFromOrUntilDate({
              date: data.validUntilDate,
              time: data.validUntilTime,
            })
          : null;

      if (!isEdit) {
        const res = await createPromoCode({
          name: data.name,
          code: data.code,
          type: data.type,
          discount: data.discount,
          productIds: data.products.map((p) => p.id),
          valid_from: validFrom,
          valid_until: validUntil,
        });
        showSuccessSnackbar(res.message);
      }

      if (isEdit) {
        if (!promoCode) {
          return;
        }

        const res = await updatePromoCode(promoCode.id, {
          name: data.name,
          code: data.code,
          type: data.type,
          discount: data.discount,
          productIds: data.products.map((p) => p.id),
          valid_from: validFrom,
          valid_until: validUntil,
        });
        showSuccessSnackbar(res.message);
      }

      push(routes.SELLER_DASHBOARD.PROMOTIONS.LIST);
      refresh();
    } catch (error) {
      handleRequestError(error);
    }
  };

  return (
    <div>
      <form
        className="space-y-[30px]"
        onSubmit={handleSubmit(onSubmit)}
        noValidate
      >
        <div className="rounded-[10px] p-6 shadow-card">
          <SectionTitle>General information</SectionTitle>
          <div className="space-y-4">
            <ControlledFormInput
              name="name"
              label="Sale Name"
              control={control}
              placeholder="Enter the title"
            />

            <ControlledFormInput
              name="code"
              label="Sale Code"
              control={control}
              placeholder="Enter the code"
              helperText="This code will be used by customers to apply the discount"
            />
          </div>
        </div>
        <div className="rounded-[10px] p-6 shadow-card">
          <SectionTitle>Discount Type</SectionTitle>
          <div className="space-y-4">
            <DiscountTypeAndValue control={control} />
            <SelectProducts control={control} setValue={setValue} />
          </div>
        </div>
        <div className="rounded-[10px] p-6 shadow-card">
          <SectionTitle>Active Dates</SectionTitle>
          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4 md:gap-6">
              <ControlledFormInput
                control={control}
                name="validFromDate"
                label="Start Date"
                type="date"
                InputProps={{
                  inputProps: {
                    min: minDateFormatted,
                  },
                }}
              />
              <ControlledFormInput
                control={control}
                name="validFromTime"
                label="Start Hour"
                type="time"
              />
            </div>
            <ControlledSwitch
              label="Set end date"
              name="addEndDate"
              control={control}
            />

            <EndDate control={control} />
          </div>
        </div>
        <div className="flex justify-end">
          <ContainedButton type="submit" loading={isSubmitting}>
            {isEdit ? 'Update Promotion' : 'Create Promotion'}
          </ContainedButton>
        </div>
      </form>
    </div>
  );
};

export default PromoCodeNewUpdate;
