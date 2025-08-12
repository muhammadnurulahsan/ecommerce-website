import * as yup from 'yup';
import { shippingProfileFormSchema } from '@/utils/yupValidations';
import { uniqueProperty } from '@/utils/yupValidations/uniqueProperty';
import { atLeastOneProperty } from '@/utils/yupValidations/atLeastOneProperty';
import { NewUpdateProductFormValues } from './types';
import { getProductHasDefaultVariant } from '@/utils/products';

uniqueProperty(yup);
atLeastOneProperty(yup);

export const newUpdateProductPriceSchema = yup
  .number()
  .transform((v) => (Number.isNaN(Number(v)) ? undefined : v))
  .positive('The price can not be negative or zero!')
  .required('Please provide a price!')
  .integer('The price must be an integer!');

const newUpdateProductStockSchema = yup
  .number()
  .transform((v) => (Number.isNaN(Number(v)) ? undefined : v))
  .min(1, 'The stock can not be zero!')
  .required('Please indicate the stock!');

const schema = ({ isEdit: isEdit }: { isEdit: boolean | null }) =>
  yup.object({
    name: yup
      .string()
      .required('Please provide a name!')
      .max(120, 'The name can not be longer than 120 characters!'),
    description: yup.string().required('Please provide a description!'),
    images: yup
      .array()
      .of(yup.mixed())
      .min(1, 'Please provide at least one image of the product!')
      .required('Please provide at least one image of the product!'),
    stock: isEdit
      ? yup.number().when('variants', {
          is: (variants: NewUpdateProductFormValues['variants']) => {
            return (
              variants.length === 0 ||
              getProductHasDefaultVariant(
                variants.map((v) => ({
                  ...v,
                  values: v.values.map((v) => v.value),
                })),
              )
            );
          },
          then: () => newUpdateProductStockSchema,
          otherwise: (s) => s.transform(() => 0),
        })
      : newUpdateProductStockSchema,
    price: newUpdateProductPriceSchema,
    discount: yup.mixed().when('onSale', {
      is: (v: boolean) => v === true,
      then: () =>
        yup
          .number()
          .transform((v) => (Number.isNaN(Number(v)) ? undefined : v))
          .required('Please provide a discount or unmark "On Sale"!')
          .max(99, 'The discount can not be greater than 99%!')
          .min(0, 'The discount can not be negative!')
          .integer('The discount must be an integer!'),
    }),
    onSale: yup.boolean(),
    sku: yup.string(),
    barCode: yup.string(),
    tags: yup
      .array()
      .of(
        yup.object({
          value: yup.string(),
        }),
      )
      .max(20, 'You can"t add more than 20 tags!')
      .min(1, 'Please provide at least one tag!')
      .required('Please provide at least one tag!'),

    options: yup
      .array()
      .of(
        yup.object({
          name: yup.string().required('Please provide a name!'),
          isEditing: yup.boolean(),
          values: yup
            .array()
            .of(
              yup.object({
                value: yup.string(),
              }),
            )
            .atLeastOneProperty('value', 'Please provide at least one value!')
            .uniqueProperty('value', (item) => `${item} is already in use!`),
        }),
      )
      .uniqueProperty('name', (item) => `${item} is already in use!`),

    variants: yup.array().of(
      yup.object({
        sku: yup.string(),
        barCode: yup.string(),
        stock: newUpdateProductStockSchema,
        price: newUpdateProductPriceSchema,
      }),
    ),

    published: yup.boolean(),
    // requiresShipping: yup.boolean(),
    hasSkuOrBarcode: yup.boolean(),
    shippingProfileId: yup
      .number()
      .when(['customShippingSettings' /* , 'requiresShipping' */], {
        is: (
          customShippingSettings: boolean /* , requiresShipping: boolean */,
        ) =>
          customShippingSettings === false /* && requiresShipping === true */,
        then: (s) =>
          s
            .min(0, 'Select a shipping profile or create a new one!')
            .required('Select a shipping profile or create a new one!'),
      }),
    shippingProfile: yup
      .object()
      .when(['customShippingSettings' /* , 'requiresShipping' */], {
        is: (
          customShippingSettings: boolean /* , requiresShipping: boolean */,
        ) => customShippingSettings === true /* && requiresShipping === true */,
        then: (s) => shippingProfileFormSchema(s).omit(['name', 'description']),
      }),
    customShippingSettings: yup.boolean(),
    categoryId: yup
      .number()
      .min(0, 'Please select a category!')
      .required('Please select a category!'),
    returnPolicyId: yup
      .number()
      .min(0, 'Please select return and refund policy!')
      .required('Please select return and refund policy!'),
  });

export const newUpdateProductFormSchema = schema;
