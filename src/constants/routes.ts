import { GetProductsParams } from '@/services/API/products';
import queryString from 'query-string';

const routes = {
  INDEX: '/',
  BLOG: {
    INDEX: '/blog',
    INFO: (slug: string) => `/blog/${slug}`,
  },
  CATEGORIES: {
    INFO: (name: string) => `/categories/${encodeURIComponent(name)}`,
  },
  CATALOG: {
    INFO: (slug: string, id: number) => `/catalog/${slug}/${id}`,
  },
  EDITOR: {
    INDEX: '/editor',
  },
  SEARCH: {
    INDEX: (params: Partial<GetProductsParams>): string => {
      const allParams: Partial<
        GetProductsParams & {
          min_price?: number;
          max_price?: number;
        }
      > = params;

      // Replace price params with price_min and price_max
      delete allParams.price;
      if (params.price && Boolean(params.price.lte || params.price.gte)) {
        allParams.min_price = params.price.gte;
        allParams.max_price = params.price.lte;
      }

      return queryString.stringifyUrl(
        {
          url: '/search',
          query: allParams as Omit<GetProductsParams, 'price'>,
        },
        {
          skipEmptyString: true,
          skipNull: true,
        },
      );
    },
  },
  PROMOTIONS: {
    INFO: (slug: string, id: number) => `/promotions/${slug}/${id}`,
  },
  LOGOUT: {
    INDEX: '/logout',
  },
  CHECKOUT: {
    INDEX: '/checkout',
  },
  AUTH: {
    INDEX: '/auth',
    CONFIRM_REGISTER: '/auth/register/confirm',
    CONFIRM_EMAIL: '/auth/update-email',
    RESET_PASSWORD: '/auth/reset-password',
  },
  SELL: {
    INDEX: '/selling',
  },
  HELP_CENTER: '/help',
  DASHBOARD: {
    INDEX: '/dashboard',
    EDIT_PROFILE: '/dashboard/edit-profile',
    MESSAGES: {
      LIST: '/dashboard/messages',
      ONE: (id: number) => `/dashboard/messages/${id}`,
    },
    SHIPPING: '/dashboard/shipping-addresses',
    BILLING: '/dashboard/billing-addresses',
    PAYMENT_METHODS: '/dashboard/payment-methods',
    REFUND_RETURN: '/dashboard/refund-return',
    CREATE_REFUND_RETURN: (id: number) => {
      return `${routes.DASHBOARD.REFUND_RETURN}/create/${id}`;
    },
    NOTIFICATIONS: '/dashboard/notifications',
    MY_ORDERS: '/dashboard/my-orders',
    NEWS_LETTERS: '/dashboard/news-letters',
    FOLLOWING: '/dashboard/following',
  },
  SELLER_DASHBOARD: {
    INDEX: '/dashboard',
    TRANSACTIONS: '/dashboard/transactions',
    NOTIFICATION: '/dashboard/notifications',
    MESSAGES: '/dashboard/messages',
    CUSTOMERS: '/dashboard/customers',
    PRODUCTS: {
      LIST: '/dashboard/products',
      NEW: '/dashboard/products/new',
      UPDATE: (id: number) => `/dashboard/products/update/${id}`,
    },
    PROMOTIONS: {
      LIST: '/dashboard/promotions',
      NEW: '/dashboard/promotions/new',
      UPDATE: (id: number) => `/dashboard/promotions/update/${id}`,
    },
    ORDERS: {
      LIST: '/dashboard/orders',
      INFO: (id: number) => `/dashboard/orders/${id}`,
      FULFILL: (id: number) => `/dashboard/orders/${id}/fulfill`,
      INVOICE: (id: number, paymentMethodId: string) =>
        `/orders/${id}/invoice?paymentMethodId=${paymentMethodId}`,
    },
    REFUND_RETURN: '/dashboard/refund-return',
    DISCOUNTER: '/dashboard/discounter',
    SHIPPING: {
      INDEX: '/dashboard/shipping',
      NEW: '/dashboard/shipping/new',
      UPDATE: (id: number) => `/dashboard/shipping/update/${id}`,
    },
    PAYPAL: '/dashboard/paypal',
    BANK_ACCOUNT: '/dashboard/bank-account',
    SETTING: '/dashboard/setting',
    POLICY_SETTINGS: '/dashboard/policies',
    ONBOARDING: {
      REFRESH: '/dashboard/onboarding/refresh',
      SUCCESS: '/dashboard/onboarding/success',
    },
  },
  WISHLIST: {
    INDEX: '/wishlist',
  },
  RECENTLY_VIEWED: {
    INDEX: '/wishlist/#recently-viewed',
  },
  STORES: {
    INDEX: '/stores',
    INFO: (slug: string) => `/stores/${encodeURIComponent(slug)}`,
  },
  CART: {
    INDEX: '/cart',
  },
  PRODUCTS: {
    INFO: (slug: string, id: number) => `/product/${slug}/${id}`,
    REVIEW: ({
      slug,
      id,
      orderItemId,
    }: {
      slug: string;
      id: number;
      orderItemId: number;
    }) => `/product/${slug}/${id}/review?orderItem=${orderItemId}`,
    REVIEWS: (slug: string, id: number) => `/product/${slug}/${id}#reviews`,
  },
  PRIVACY_POLICY: '/privacy-policy',
};

export default routes;
