import { GetBrandsParams } from '@/services/API/brands';
import queryString from 'query-string';

export const COUNTRIES = {
  LIST: '/countries',
  LIST_ONLY_SELLERS: '/countries/sellers',
  STATES: (id: number) => `/countries/${id}/states`,
};

export const EXCHANGE_RATES = {
  RATES: (currency: string) => `/exchange-rates?currency=${currency}`,
};

export const AUTH = {
  RESET_PASSWORD: '/auth/forget-password',
  RESET_PASSWORD_CONFIRM: '/auth/forget-password/confirm',
  CONFIRM_REGISTRATION: '/auth/register/confirm',
  CONFIRM_EMAIL: '/auth/update-email/confirm',
  PROFILE: '/auth/profile',
  REGISTER: '/auth/register',
  LOGIN: '/auth/login',
};

export const BRANDS = {
  LIST: (params?: GetBrandsParams) =>
    params ? '/brands?' + queryString.stringify(params) : '/brands',
};

export const EDITOR = {
  ASSETS: {
    LIST: '/editor/assets',
    CREATE: '/editor/assets',
    DELETE: (id: number) => `/editor/assets/${id}`,
  },
  PAGES: {
    ONE: (id: number) => `/editor/pages/${id}`,
    ONE_BY_PATH: (path: string) => `/editor/pages/path?path=${path}`,
    UPDATE: (id: number) => `/editor/pages/${id}`,
  },
};

export const BLOG = {
  POSTS: {
    LIST: '/blog/posts',
    ONE: (idOrSlug: number | string) => `/blog/posts/${idOrSlug}`,
  },
  CATEGORIES: {
    LIST: '/blog/categories',
  },
};

export const RETURN_POLICIES = {
  LIST: '/return-policies',
  CREATE: '/return-policies',
  UPDATE: (id: number) => `/return-policies/${id}`,
  DELETE: (id: number) => `/return-policies/${id}`,
};

export const CATEGORIES = {
  LIST: (ops?: { withImages?: boolean; inNav?: boolean }) =>
    queryString.stringifyUrl({
      url: '/categories',
      query: ops,
    }),
  FROM_PRODUCT: (productId: number) => `/categories/by-product/${productId}`,
  ONE: (id: number) => `/categories/${id}`,
};

export const CUSTOMER = {
  SETTINGS: '/users/customers/settings',
  SHIPPING_ADDRESS: '/addresses/customers/shipping',
  BILLING_ADDRESSES: '/addresses/customers/billing',
  ORDER_ITEMS: {
    ACTIONS: (orderItemId: number) =>
      `/users/customers/order-items/${orderItemId}/actions`,
  },
  WISHLIST: '/users/customers/wishlists',
  CART: {
    LIST: '/users/customers/cart',
    ADD: (productId: number, variantId: number) =>
      `/users/customers/cart/${productId}/${variantId}`,
    REMOVE: (productId: number, variantId: number) =>
      `/users/customers/cart/${productId}/${variantId}`,
    UPDATE: (productId: number, variantId: number) =>
      `/users/customers/cart/${productId}/${variantId}`,
    PRICE: '/users/customers/cart/price',
    DELIVERY_TIME: '/users/customers/cart/delivery',
  },
  VIEWED_PRODUCTS: '/users/customers/cart',
  CARDS: '/users/customers/cards',
  FOLLOWING: {
    LIST: '/users/customers/following',
    ADD: (storeId: number) => `/users/customers/following/${storeId}`,
    DELETE: (storeId: number) => `/users/customers/following/${storeId}`,
  },
};

export const STORES = {
  VALIDATE_STORE_NAME: '/stores/validate',
  STORES: '/stores',
  PATHS: '/stores/slugs',
};

export const ORDERS = {
  FULFILL: (orderId: number) => `/orders/${orderId}/fulfill`,
  INVOICE: (orderId: number) => `/orders/${orderId}/invoice`,
};

export const ORDER_ITEMS = {
  CANCEL: (orderItemId: number) => `/orders/order-items/${orderItemId}/cancel`,
};

export const SELLER = {
  SETTINGS: '/users/sellers/settings',
  ONBOARDING: '/users/sellers/onboarding',
  REQUIREMENTS: '/users/sellers/requirements',
  CLOSE_STORE: '/users/sellers/close-store',
  BANK_ACCOUNT: {
    LIST: `/users/sellers/bank-account`,
    CREATE: '/users/sellers/bank-account',
    UPDATE: (id: string) => `/users/sellers/bank-account/${id}`,
    DELETE: (id: string) => `/users/sellers/bank-account/${id}`,
  },
  SHIPPING_PROFILES: {
    LIST: '/shipping-profiles',
    ONE: (id: number) => `/shipping-profiles/${id}`,
    CREATE: '/shipping-profiles',
  },
  PRODUCTS: {
    LIST: '/users/sellers/products',
    ONE: (id: number) => `/users/sellers/products/${id}`,
    ALL_STATS: '/users/sellers/products/stats',
  },
  ORDERS: {
    LIST: '/users/sellers/orders',
    ONE: (id: number) => `/users/sellers/orders/${id}`,
    ALL_STATS: '/users/sellers/orders/stats',
  },
  CUSTOMERS: {
    LIST: '/users/sellers/customers',
    ALL_STATS: '/users/sellers/customers/stats',
  },
  PROMO_CODES: {
    LIST: '/promotional-codes',
    ONE: (id: number) => `/promotional-codes/${id}`,
    CREATE: '/promotional-codes',
    UPDATE: (id: number) => `/promotional-codes/${id}`,
    DELETE: (id: number) => `/promotional-codes/${id}`,
  },
};

export const PRODUCTS = {
  LIST: '/products',
  CREATE: '/products',
  ONE: (id: number) => `/products/${id}`,
  UPDATE: (id: number) => `/products/${id}`,
  DELETE: (id: number) => `/products/${id}`,

  RATING: (id: number) => `/products/${id}/rating`,
  REVIEWS: {
    LIST: (productId: number) => `/products/${productId}/reviews`,
    CREATE: (productId: number) => `/products/${productId}/reviews`,
  },
  SIMILARS: (id: number) => `/products/${id}/similars`,

  PATHS: '/products/paths',
};

export const CHATS = {
  LIST: '/chats',
  MESSAGES: (chatId: number, paginate: { offset: number; limit: number }) =>
    `/chats/${chatId}/messages?${new URLSearchParams([
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      ...(Object.entries(paginate) as any),
    ])}`,
};

export const PROMOTIONS = {
  LIST: '/promotions',
  ONE: (id: number) => `/promotions/${id}`,
};

export const PROMO_CODES = {
  VALIDATE: '/promotional-codes/validation',
};

export const SEARCH_HISTORY = {
  LIST: (ops: { limit?: number }) => {
    return queryString.stringifyUrl({
      url: '/search-history',
      query: ops,
    });
  },
  UPDATE: (id: number) => `/search-history/${id}`,
  CREATE: '/search-history',
};

export const ADDRESSES_CRUD_TYPES = {
  GET: {
    shipping: CUSTOMER.SHIPPING_ADDRESS,
    billing: CUSTOMER.BILLING_ADDRESSES,
  },
  PUT: {
    shipping: CUSTOMER.SHIPPING_ADDRESS,
    billing: CUSTOMER.BILLING_ADDRESSES,
  },
  POST: {
    shipping: CUSTOMER.SHIPPING_ADDRESS,
    billing: CUSTOMER.BILLING_ADDRESSES,
  },
};
