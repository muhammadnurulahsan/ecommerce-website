import { UploadFile } from '@/components/uploaders/Upload';
import { ProductShippingProfileFormValues } from '@/types/shippingProfiles';

export enum NEW_UPDATE_PRODUCT_OPTION_ENUM {
  SIZE = 'Size',
  COLOR = 'Color',
  MATERIAL = 'Material',
  STYLE = 'Style',
}

export interface NewUpdateProductFormValues {
  name: string;
  description: string;
  stock: number | '';
  categoryId: number;
  returnPolicyId: number;
  shippingProfileId?: number;
  published: boolean;
  price: number | '';
  discount: number | '';
  images: UploadFile[];
  deleteImages: number[]; // used when isEdit is true
  addImages: UploadFile[]; // used when isEdit is true
  onSale: boolean;
  customShippingSettings: boolean;
  shippingProfile?: ProductShippingProfileFormValues;
  sku?: string;
  barCode?: string;
  tags: { inputValue: string | undefined; value: string }[];
  brand: string;
  // requiresShipping: boolean;
  hasSkuOrBarcode: boolean;

  options: {
    dbId: number | undefined; // we can't use id because useFieldArray generates an id for each item
    clientId: string | undefined;
    name: NEW_UPDATE_PRODUCT_OPTION_ENUM;
    values: {
      value: string;
      clientId: string | undefined;
    }[];
    isEditing: boolean;
  }[];

  variants: {
    dbId: number | undefined;
    clientId: string | undefined;
    title: string;
    stock: number;
    price: number;
    sku: string;
    barCode: string;
    values: {
      value: string;
    }[];
    deletedOnCreation?: boolean;
  }[];
}

export type TableVariant = NewUpdateProductFormValues['variants'][0];
