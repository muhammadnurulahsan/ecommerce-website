'use client';
import type { Product, ProductVariant } from '@/types/products';
import {
  useActualCurrency,
  useUserPreferencesStore,
} from '@/hooks/stores/useUserPreferencesStore';
import { useRouter } from 'next/navigation';
import { ReactNode, useCallback, useEffect, useMemo, useState } from 'react';
import { usePriceCalculator } from '@/hooks/usePriceCalculator';
import {
  getProductFirstVariantPrice,
  isProductFreeShipping,
  sortProductOptionsOrVariants,
} from '@/utils/products';
import routes from '@/constants/routes';
import {
  Star,
  Minus,
  Plus,
  ChatCircle,
  Heart,
} from '@phosphor-icons/react/dist/ssr';
import NextLink from 'next/link';
import { useCartActions } from '@/hooks/cart/useCartActions';
import useCart from '@/hooks/queries/customer/useCart';
import {
  ButtonBase,
  ContainedButton,
  IconButton,
  OutlinedButton,
} from '@/ui-kit/buttons';
import { useCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { getProductSelectedVariantInCart } from '@/utils/cart';
import {
  parseAsArrayOf,
  parseAsString,
  useQueryState,
} from 'next-usequerystate';
import { Link, Typography } from '@/ui-kit/typography';
import { cx } from 'cva';
import useWishlist from '@/hooks/queries/customer/useWishlist';
import { useWishlistActions } from '@/hooks/wishlist/useWishlistActions';
import { Tooltip } from '@/ui-kit/tooltips';
import { Divider } from '@/ui-kit/divider';
import { useDebounce } from '@/hooks/useDebounce';
import { CartItem } from '@/types/cart';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';

const ProductsCardBadge = ({
  variant,
  children,
}: {
  variant: 'black' | 'red';
  children: ReactNode;
}) => {
  return (
    <span
      className={cx(
        'rounded-sm px-2 py-[5px] text-xs/none font-medium text-white md:text-sm/none',
        variant === 'black' && 'bg-text-primary',
        variant === 'red' && 'bg-error-main',
      )}
    >
      {children}
    </span>
  );
};

const Price = ({
  children,
  hasDiscount,
}: {
  children: ReactNode;
  hasDiscount: boolean;
}) => {
  return (
    <Typography
      className={cx(
        'text-[32px] font-semibold',
        hasDiscount ? 'text-error-main' : 'text-text-primary',
      )}
    >
      {children}
    </Typography>
  );
};

const getProductHasStock = (stock: number): boolean => {
  return Number(stock ?? 0) > 0;
};

const ProductRatingAndBadges = ({
  isFreeShipping,
  hasDiscount,
  discount,
  isMobile,
  rating,
  product,
}: {
  hasDiscount: boolean;
  isFreeShipping: boolean;
  discount: number;
  isMobile: boolean;
  rating: number;
  product: Product;
}) => {
  return (
    <div
      className={cx(
        'flex-wrap items-center gap-2 md:gap-4',
        isMobile ? 'flex md:hidden' : 'hidden md:flex',
      )}
    >
      <div className="flex items-center gap-1">
        <span className="sr-only">
          {rating}
          out of 5
        </span>
        <Star size={14} className="text-warning-main" weight="fill" />
        <Typography className="text-xs/none font-semibold" component="span">
          {rating}
        </Typography>
      </div>
      <div className="flex items-center gap-1">
        <ChatCircle size={14} className="text-grey-dark" weight="fill" />
        <NextLink
          passHref
          legacyBehavior
          href={routes.PRODUCTS.REVIEWS(product.slug, product.id)}
        >
          <Link
            className="text-xs/none font-semibold text-text-primary"
            underline="hover"
          >
            {`${product.totalReviews ?? 0} ${
              product?.totalReviews === 1 ? 'Review' : 'Reviews'
            }`}
          </Link>
        </NextLink>
      </div>
      {hasDiscount && (
        <ProductsCardBadge variant="red">-{discount}%</ProductsCardBadge>
      )}
      {isFreeShipping && (
        <ProductsCardBadge variant="black">Free Shipping</ProductsCardBadge>
      )}
    </div>
  );
};

const AddToWishBtn = ({ product }: { product: Product }) => {
  const { wishlist } = useWishlist();
  const { addWishlist, removeWishlist } = useWishlistActions();

  const isWish = Boolean(wishlist?.[product.id]);
  return (
    <Tooltip title={isWish ? 'Remove from Wishlist' : 'Add to Wishlist'}>
      <IconButton
        onClick={() =>
          isWish ? removeWishlist(product) : addWishlist(product)
        }
        color="inherit"
        className="rounded-sm border border-solid border-grey-main p-2 px-4"
      >
        <Heart
          size={16}
          className={cx(
            'transition-colors duration-300',
            isWish ? 'text-error-main' : 'text-text-primary',
          )}
          weight={isWish ? 'fill' : 'regular'}
        />
      </IconButton>
    </Tooltip>
  );
};

const AddToCartBtn = ({
  product,
  variant,
}: {
  product: Product;
  variant: ProductVariant | null;
}) => {
  const [amount, setAmount] = useState<number>(0);
  const debouncedAmount = useDebounce(amount, 1000);
  const { push } = useRouter();
  const { cart, isLoading: isLoadingCart } = useCart();

  const { addToCart, updateItem } = useCartActions();

  const addedItemToCart = useMemo(() => {
    if (!variant?.id) return null;

    return getProductSelectedVariantInCart(cart, {
      productId: product.id,
      variantId: variant.id,
    });
  }, [cart, product.id, variant?.id]);

  const handleAddToCart = async () => {
    if (!variant) return;
    // if (!amount) return;

    if (addedItemToCart) {
      push(routes.CART.INDEX);
      return;
    }

    // if (amount > variant.stock) {
    //   return;
    // }

    if (!addedItemToCart) {
      await addToCart(product, variant, 1, {
        shouldGoToCart: false,
      });
    }
  };

  let title = 'Add to cart';
  const hasStock = !!variant && getProductHasStock(variant.stock);

  if (!hasStock && variant) {
    title = 'Out Of Stock';
  }

  const canReduce = amount > 1;
  const canIncrease = !!variant && Boolean(amount < variant.stock);

  const ButtonComponent = hasStock ? ContainedButton : OutlinedButton;

  const updateAmountAndAlert = useCallback(
    async (addedItemToCart: CartItem, amount: number) => {
      await updateItem(
        {
          productId: addedItemToCart.product_id,

          variantId: addedItemToCart.variant_id,
        },
        {
          quantity: amount,
        },
      );

      showSuccessSnackbar('Your cart has been updated successfully!');
    },
    [updateItem],
  );

  useEffect(() => {
    if (!addedItemToCart?.id || typeof addedItemToCart.quantity === 'undefined')
      return;
    if (!debouncedAmount) return;

    if (addedItemToCart.quantity !== debouncedAmount) {
      updateAmountAndAlert(addedItemToCart, debouncedAmount);
    }
  }, [addedItemToCart, debouncedAmount, updateAmountAndAlert]);

  useEffect(() => {
    if (!addedItemToCart?.quantity) return;
    setAmount(addedItemToCart?.quantity);
  }, [addedItemToCart?.quantity]);

  return (
    <>
      {addedItemToCart ? (
        <div className="flex h-12 w-full border border-solid border-grey-main bg-grey-light">
          <ButtonBase
            className="px-6 py-4"
            aria-label="Reduce Amount"
            disabled={!canReduce}
            onClick={() =>
              setAmount((amount) => {
                if (amount === 1) {
                  return amount;
                }
                return amount - 1;
              })
            }
          >
            <Minus size={16} weight="bold" />
          </ButtonBase>
          <div className="py-2">
            <Divider orientation="vertical" />
          </div>

          <Typography
            className="flex flex-1 items-center justify-center px-6 text-base/normal font-medium"
            component="span"
          >
            {amount || addedItemToCart?.quantity}
          </Typography>
          <div className="py-2">
            <Divider orientation="vertical" />
          </div>

          <ButtonBase
            disabled={!canIncrease}
            className="px-6 py-4"
            aria-label="Increase Amount"
            onClick={() => setAmount((amount) => amount + 1)}
          >
            <Plus size={16} weight="bold" />
          </ButtonBase>
        </div>
      ) : (
        <ButtonComponent
          disabled={!variant || !hasStock}
          onClick={handleAddToCart}
          loading={isLoadingCart}
          color={'primary'}
          className={`h-12 w-full ${
            !hasStock && variant ? '!border-error-main !text-error-main' : ''
          }`}
        >
          {title}
        </ButtonComponent>
      )}
    </>
  );
};

// const ShareNetworkMenu = ({
//   originUrl,
//   product,
// }: {
//   product: Product;
//   originUrl: string;
// }) => {
//   const { open, menuAria, buttonAria, handleClick, anchorEl, handleClose } =
//     useMenu();
//   const pathname = usePathname();
//   const pageUrl = `${originUrl}${pathname}`;
//
//   return (
//     <>
//       <Menu
//         open={open}
//         onClose={handleClose}
//         anchorEl={anchorEl}
//         {...menuAria}
//         slotProps={{
//           paper: {
//             className: 'w-auto',
//           },
//         }}
//       >
//         <MenuItem
//           href={getShareUrl('facebook', {
//             pageUrl: pageUrl,
//             title: product.name,
//           })}
//           target="_blank"
//           className="[&>a]:flex [&>a]:items-center"
//         >
//           <SocialIconButton>
//             <FacebookIcon width={24} height={24} />
//           </SocialIconButton>
//           Facebook
//         </MenuItem>
//         <MenuItem
//           href={getShareUrl('twitter', {
//             pageUrl: pageUrl,
//             title: product.name,
//           })}
//           target="_blank"
//           className="[&>a]:flex [&>a]:items-center"
//         >
//           <SocialIconButton>
//             <TwitterIcon width={24} height={24} />
//           </SocialIconButton>
//           Twitter
//         </MenuItem>
//       </Menu>
//       <HeaderButton
//         size="small"
//         aria-label="Share Product"
//         onClick={handleClick}
//         {...buttonAria}
//       >
//         <ShareNetwork size={24} />
//       </HeaderButton>
//     </>
//   );
// };

// const ShareIconsRow = ({
//   product,
//   originUrl,
// }: {
//   product: Product;
//   originUrl: string;
// }) => {
//   const pathname = usePathname();
//   const pageUrl = `${originUrl}${pathname}`;
//
//   return (
//     <div className="hidden items-center gap-2 sm:flex">
//       <Link
//         target="_blank"
//         href={getShareUrl('facebook', {
//           pageUrl: pageUrl,
//           title: product.name,
//         })}
//         passHref
//         legacyBehavior
//       >
//         <SocialIconButton aria-label="Share on Facebook">
//           <FacebookIcon />
//         </SocialIconButton>
//       </Link>
//       <Link
//         target="_blank"
//         href={getShareUrl('twitter', {
//           pageUrl: pageUrl,
//           title: product.name,
//         })}
//         passHref
//         legacyBehavior
//       >
//         <SocialIconButton aria-label="Share on Twitter">
//           <TwitterIcon width={36} height={36} />
//         </SocialIconButton>
//       </Link>
//     </div>
//   );
// };

export const ProductInfo = ({ product }: { product: Product }) => {
  // const [isReporting, setIsReporting] = useState(false);
  // const [isFirstReporting, setIsFirstReporting] = useState(false);
  // const openAuth = useAuthModalStore((state) => state.open);
  // const { profile } = useProfile();
  // const { wishlist } = useWishlist();
  // const isWish = Boolean(wishlist?.[product.id]);

  const [queryOptions, setQueryOptions] = useQueryState(
    'options',
    parseAsArrayOf(parseAsString).withDefault([]),
  );
  const shippingCountry = useUserPreferencesStore(
    (state) => state.shippingCountry,
  );
  const actualCurrency = useActualCurrency();
  const converter = useCurrencyConverter();

  const productOptions = useMemo(() => {
    return sortProductOptionsOrVariants(product.options || []);
  }, [product.options]);

  const selectedVariant = useMemo<ProductVariant | null>(() => {
    if (product.variants?.length === 1) return product.variants[0];
    if (!queryOptions.length) return null;
    if (queryOptions.length !== productOptions.length) return null;

    return (
      product.variants?.find((v) => {
        const variantValues = v.values;
        return variantValues.every(
          (value, index) => value === queryOptions[index],
        );
      }) || null
    );
  }, [product.variants, productOptions.length, queryOptions]);

  // const { addWishlist, removeWishlist } = useWishlistActions();
  const { totalFormatted, isFree, priceFormatted } = usePriceCalculator(
    [
      {
        discount: product.discount,
        price:
          selectedVariant?.price ??
          getProductFirstVariantPrice(product.variants || []) ??
          product.price,
      },
    ],
    {
      currency: actualCurrency ?? undefined,
      exchangeRate: converter(1, {
        from: product.currency ?? null,
        to: actualCurrency,
      }),
      shouldRound: true,
    },
  );

  const isFreeShipping = useMemo(
    () => isProductFreeShipping(shippingCountry, product),
    [product, shippingCountry],
  );

  const hasDiscount = !!product?.discount;
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const hasStock = Boolean(
    selectedVariant && getProductHasStock(selectedVariant.stock),
  );

  // const handleReportClick = () => {
  //   if (!profile) {
  //     openAuth('login');
  //   }
  //   if (profile?.role !== USER_ROLES.USER) {
  //     return;
  //   }
  //   setIsReporting(true);
  //   setIsFirstReporting(true);
  // };

  // const handleReportClose = () => {
  //   setIsReporting(false);
  // };

  const rating = product.rating ?? 0;

  return (
    <div className="relative flex w-full flex-col gap-4 md:gap-6">
      {/* {profile && isFirstReporting && ( */}
      {/*   <ReportProductModal */}
      {/*     open={isReporting} */}
      {/*     onClose={handleReportClose} */}
      {/*     productId={product.id} */}
      {/*     // onSubmit={handleAddCard} */}
      {/*     // isLoading={isLoading} */}
      {/*   /> */}
      {/* )} */}

      <div className="flex flex-col gap-[14px] sm:hidden">
        <div className="flex flex-wrap justify-between gap-1">
          <ProductRatingAndBadges
            isFreeShipping={isFreeShipping}
            hasDiscount={hasDiscount}
            discount={product.discount}
            rating={rating}
            product={product}
            isMobile
          />
        </div>
      </div>
      <ProductRatingAndBadges
        isFreeShipping={isFreeShipping}
        hasDiscount={hasDiscount}
        discount={product.discount}
        rating={rating}
        product={product}
        isMobile={false}
      />
      <div className="flex flex-col gap-2">
        <Typography
          className="text-2xl/7 font-semibold md:text-[34px]/[39px]"
          component="h3"
        >
          {product.name}
        </Typography>
        <span className="text-sm/normal md:text-base/normal">
          Seller:{' '}
          <NextLink
            legacyBehavior
            passHref
            href={routes.STORES.INFO(product.store.slug)}
          >
            <Link underline="none" className="font-semibold">
              {product.store.name}
            </Link>
          </NextLink>
        </span>
      </div>

      <div className="flex items-end gap-4">
        <Price hasDiscount={hasDiscount}>
          {isFree ? 'Free' : totalFormatted}
        </Price>
        {hasDiscount && (
          <Typography component="s" className="mr-2 text-lg/6">
            {priceFormatted}
          </Typography>
        )}
      </div>
      {!!productOptions?.length && (
        <div className="flex flex-col gap-3">
          {productOptions.map((o, index) => (
            <div className="flex flex-col gap-2" key={o.id}>
              <Typography className="text-sm/normal font-medium">
                Select {o.name}
              </Typography>
              <div className="flex flex-wrap gap-3">
                {o.values.map((v) => {
                  const isSelected = queryOptions?.[index] === v;

                  return (
                    <OutlinedButton
                      onClick={() => {
                        setQueryOptions((old) => {
                          const newOptions = [...old];

                          if (newOptions[index] === v) {
                            return newOptions;
                          }

                          newOptions[index] = v;
                          return newOptions;
                        });
                      }}
                      title={v}
                      className={`min-h-0 w-[70px] rounded px-2.5 text-sm/normal ${
                        isSelected ? 'border-primary-main' : 'border-grey-main'
                      }`}
                      color="inherit"
                      key={v}
                    >
                      {v}
                    </OutlinedButton>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="fixed bottom-0 left-0 z-[1] flex w-full flex-row gap-4 bg-white p-4 sm:relative sm:flex-col sm:p-0 md:z-auto md:flex-row">
        <div className="flex-1 md:max-w-[280px]">
          <AddToCartBtn
            product={product}
            variant={selectedVariant}
            key={selectedVariant?.id} // the key is needed so the debouncedAmount gets synced
          />
        </div>
        <AddToWishBtn product={product} />
      </div>

      {/* <ShareIconsRow product={product} originUrl={originUrl} /> */}
    </div>
  );
};
