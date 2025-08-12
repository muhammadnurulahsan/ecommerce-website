import { Category } from './categories';
import type { Image } from './image';
import { ReturnPolicy } from './return-policies';
import { ShippingProfile } from './shippingProfiles';

export interface ProductSearchSuggestion {
  suggestion: string;
  highlight: string;
}

export interface ProductShipsTo {
  id: number | null;
  name: string | null;
  iso2: string | null;
  iso3: string | null;
  everywhere: boolean;
  price: number;
  minProcessingDays: number;
  maxProcessingDays: number;
  minExpectedDays: number;
  maxExpectedDays: number;
}

export interface Product {
  createdAt: number;
  id: number;
  name: string;
  slug: string;
  categories?: Category[]; // Elastic search returns categories as an array
  category?: Category; // Postgres returns just one category, one that doesn't have children
  description: string;
  discount: number;
  brand: string | null;
  price: number;
  // stock: number;
  // sku: string;
  currency: string;
  published: boolean;
  store: {
    id: number;
    name: string;
    slug: string;
    verified: boolean;
  };
  deletedAt: string | null;
  tags: string[];
  images: Image[];
  rating: number | null;
  totalReviews: number | null;
  shipsTo?: ProductShipsTo[];
  returnPolicy?: null | ReturnPolicy;

  variants?: ProductVariant[];
  options?: ProductOption[];
}

export interface ProductVariant {
  id: number;
  title: string;
  sku: string;
  barCode: string;
  price: number;
  stock: number;
  productId: number;
  values: string[];
  position: number;
}

export interface ProductOption {
  id: number;
  name: string;
  values: string[];
  position: number;
}

export type SellerProduct = Pick<
  Product,
  | 'id'
  | 'name'
  | 'slug'
  // | 'sku'
  | 'price'
  | 'rating'
  // | 'stock'
  | 'images'
  | 'description'
  | 'discount'
  | 'category'
  | 'totalReviews'
  | 'published'
  | 'tags'
  | 'currency'
  | 'brand'
  | 'returnPolicy'
  | 'variants'
  | 'options'
> & {
  shippingProfile: null | ShippingProfile;
};

export interface ProductWithQuantity extends Product {
  quantity: number;
}

// Elastic search available filters
export interface ProductFilters {
  max_price: {
    value: number | null;
  };
  min_price: {
    value: number | null;
  };
  with_discount: {
    doc_count: number;
  };
  free_shipping: {
    doc_count: number;
  };
  categories: {
    buckets: {
      key: string;
      doc_count: number;
    }[];
  };
  brands: {
    buckets: {
      key: string;
      doc_count: number;
    }[];
  };
}

export interface ProductReview {
  id: number;
  comment: string | null;
  rating: number;
  images: Image[];
  createdAt: string;
  author: {
    id: number;
    firstName: string;
    lastName: string;
  };
}
