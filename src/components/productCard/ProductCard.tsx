'use client';
import { useCallback, useMemo, useState } from 'react';
import Image from 'next/image';
import NextLink from 'next/link';
// import dynamic from 'next/dynamic';
import { Heart, DotsThree, Star } from '@phosphor-icons/react/dist/ssr';
import useMenu from '@/hooks/useMenu';
import { ContainedButton, IconButton, OutlinedButton } from '@/ui-kit/buttons';
import { MenuItem, Menu } from '@/ui-kit/menu';
import type { Product } from '@/types/products';
import routes from '@/constants/routes';
import { useWishlistActions } from '@/hooks/wishlist/useWishlistActions';
import { useCartActions } from '@/hooks/cart/useCartActions';
import { useTheme } from '@mui/material/styles';
import useMediaQuery from '@mui/material/useMediaQuery';
// import { LoadingBackdrop } from '@/ui-kit/backdrops';
import { useRouter } from 'next/navigation';
import { cx } from 'cva';
import { calculatePrice, formatPrice } from '@/utils/currency';
import { Typography, Link } from '@/ui-kit/typography';
import { breakpoints } from '@/lib/theme/breakpoints';
import ProductOptionsModal from '../modals/products/ProductOptionsModal';
import SimilarProductsModal from '../modals/products/SimilarProductsModal';
import {
  getProductFirstImage,
  getProductFirstVariantPrice,
} from '@/utils/products';
import { ChatCircle } from '@phosphor-icons/react';
import { Tooltip } from '@/ui-kit/tooltips';

export interface ProductCardProps {
  product: Product;
  isWish: boolean;
  isCart: boolean;
  isFreeShipping: boolean;
  size?: 'medium' | 'large';
  currency: string;
  exchangeRate: number;
}

// const SimilarProductsModal = dynamic(
//   () => import('../modals/products/SimilarProductsModal'),
//   {
//     ssr: false,
//     loading: () => <LoadingBackdrop open={true} />,
//   },
// );
//
// const ProductOptionsModal = dynamic(
//   () => import('../modals/products/ProductOptionsModal'),
//   {
//     ssr: false,
//     loading: () => <LoadingBackdrop open={true} />,
//   },
// );

const ProductsCardBadge = ({
  children,
  error,
}: {
  children: React.ReactNode;
  error?: boolean;
}) => {
  return (
    <span
      className={cx(
        'rounded-sm bg-text-primary px-2 py-[3px] text-xs/normal text-white',
        error && '!bg-error-main',
      )}
    >
      {children}
    </span>
  );
};

const ProductImageContainer = ({
  children,
  size,
}: {
  children: React.ReactNode;
  size: ProductCardProps['size'];
}) => {
  return (
    <div
      className={cx(
        'relative h-[218px] w-full min-w-[auto]',
        size === 'medium' ? 'sm:h-[218px]' : 'sm:h-[270px]',
      )}
    >
      {children}
    </div>
  );
};

const ProductCard = ({
  product,
  isWish,
  isCart,
  size = 'medium',
  isFreeShipping,
  currency = 'USD',
  exchangeRate = 1,
}: ProductCardProps): JSX.Element => {
  const {
    handleClick: handleClickMenu,
    handleClose: handleCloseMenu,
    open: openMenu,
    anchorEl: anchorElMenu,
    menuId,
    buttonId,
  } = useMenu();
  const [isOpenOptions, setIsOpenOptions] = useState({
    firstOpen: false,
    open: false,
  });
  const [isOpenSimilar, setIsOpenSimilar] = useState({
    firstOpen: false,
    open: false,
  });
  const { addWishlist, removeWishlist } = useWishlistActions();
  const { addToCart } = useCartActions();
  const { push } = useRouter();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const selectedVariant = useMemo(() => {
    return product?.variants?.find((v) => !!v.stock);
  }, [product.variants]);

  const hasStock = Boolean(selectedVariant?.stock);
  const showBadge = Boolean(product.discount > 0 || isFreeShipping) && hasStock;

  const { price, originalPrice } = useMemo(() => {
    const prices = calculatePrice({
      price: getProductFirstVariantPrice(product.variants) ?? product.price,
      discount: product.discount,
      exchangeRate,
    });

    const price = formatPrice(prices.total, { currency, shouldRound: true });

    const originalPrice = formatPrice(prices.subtotal, {
      currency,
      shouldRound: true,
    });

    return {
      originalPrice,
      price,
    };
  }, [
    currency,
    exchangeRate,
    product.discount,
    product.price,
    product.variants,
  ]);
  const rating = product.rating ?? 0;

  const addProductToCart = useCallback(async () => {
    if (!isCart && selectedVariant) {
      await addToCart(product, selectedVariant, undefined, {
        shouldGoToCart: true,
      });
    }
  }, [addToCart, isCart, product, selectedVariant]);

  const addToWishList = useCallback(
    async (product: Product) => {
      await addWishlist(product);
    },
    [addWishlist],
  );
  const removeFromWishList = useCallback(
    async (product: Product) => {
      await removeWishlist(product);
    },
    [removeWishlist],
  );

  const handleOpenOptionsModal = useCallback(
    () =>
      setIsOpenOptions({
        firstOpen: true,
        open: true,
      }),
    [],
  );
  const handleOpenSimilarModal = useCallback(() => {
    handleCloseMenu();
    setIsOpenSimilar({
      firstOpen: true,
      open: true,
    });
  }, [handleCloseMenu]);

  const isDesktop = !isMobile;

  const firstImage = useMemo(() => {
    return getProductFirstImage(product.images);
  }, [product.images]);

  return (
    <div className="flex h-full w-full flex-col gap-2 overflow-hidden rounded-lg bg-white pb-4 shadow-[0px_5px_14px_0px_rgba(183,190,205,0.25)] transition-shadow duration-300 hover:shadow-[0px_2px_14px_0px_rgba(183,190,205,0.50)]">
      <Tooltip
        classes={{
          tooltip: 'm-0 p-0',
        }}
        placement="bottom"
        sameWidth
        disableFlip
        TransitionProps={{ timeout: 0 }}
        title={
          <div className="h-full w-full rounded-lg p-4 shadow-[0px_2px_14px_-14px_rgba(183,190,205,0.50)]">
            {isCart && hasStock && (
              <ContainedButton
                onClick={() => push(routes.CART.INDEX)}
                className="mt-auto w-full"
                color="primary"
              >
                In Cart
              </ContainedButton>
            )}
            {!isCart && hasStock && (
              <OutlinedButton
                onClick={() => addProductToCart()}
                className="mt-auto w-full"
              >
                Buy
              </OutlinedButton>
            )}
            {Boolean(!hasStock || product?.deletedAt) && (
              <OutlinedButton
                disabled
                className="mt-auto w-full !border-error-main !text-error-main"
              >
                Out Of Stock
              </OutlinedButton>
            )}
          </div>
        }
      >
        <div className="flex flex-col gap-2">
          <ProductImageContainer size={size}>
            <NextLink
              href={routes.PRODUCTS.INFO(product.slug, product.id)}
              className="relative block h-full w-full overflow-hidden"
            >
              <Image
                src={firstImage?.url ?? 'https://i.ibb.co/drQ6ZX5/9.png'}
                fill
                className="object-cover"
                alt={product.name}
                sizes={`(max-width: ${
                  breakpoints.values.sm satisfies number
                }px) 50vw, (max-width: ${
                  breakpoints.values.sm satisfies number
                }px) 33vw, 20vw`}
                quality={50}
              />
            </NextLink>
            <div className="absolute right-4 top-4 flex flex-col gap-4">
              <IconButton
                aria-label="Add to favorites"
                onClick={() => {
                  if (isWish) {
                    removeFromWishList(product);
                  } else {
                    addToWishList(product);
                  }
                }}
                className="p-0 text-text-primary hover:text-error-main"
              >
                {isWish ? (
                  <Heart size={24} color="red" weight="fill" />
                ) : (
                  <Heart size={24} />
                )}
              </IconButton>

              {hasStock && (
                <IconButton
                  aria-haspopup={isDesktop && menuId ? 'true' : undefined}
                  aria-expanded={isDesktop && openMenu ? 'true' : undefined}
                  onClick={isDesktop ? handleClickMenu : handleOpenOptionsModal}
                  aria-controls={isDesktop && openMenu ? menuId : undefined}
                  id={buttonId}
                  aria-label="Open product options"
                  className="bg-white p-0 text-text-primary hover:bg-white"
                >
                  <DotsThree size={24} weight="bold" />
                </IconButton>
              )}
              {Boolean(isMobile && isOpenOptions?.firstOpen) && (
                <ProductOptionsModal
                  handleSimilarProducts={() => {
                    handleOpenSimilarModal();
                  }}
                  isOpen={isOpenOptions?.open}
                  onClose={() =>
                    setIsOpenOptions((old) => ({
                      ...old,
                      open: false,
                    }))
                  }
                  handleAddWish={() => addToWishList(product)}
                  handleRemoveWish={() => removeFromWishList(product)}
                  isWish={isWish}
                />
              )}

              {isDesktop && hasStock && (
                <Menu
                  anchorEl={anchorElMenu}
                  open={openMenu}
                  onClose={handleCloseMenu}
                  id={menuId}
                  MenuListProps={{
                    'aria-labelledby': buttonId,
                  }}
                  transformOrigin={{
                    vertical: -16,
                    horizontal: 0,
                  }}
                >
                  {!isWish ? (
                    <MenuItem divider onClick={() => addToWishList(product)}>
                      Add to Wishlist
                    </MenuItem>
                  ) : (
                    <MenuItem
                      divider
                      onClick={() => removeFromWishList(product)}
                    >
                      Remove from Wishlist
                    </MenuItem>
                  )}
                  <MenuItem
                    onClick={() => {
                      handleOpenSimilarModal();
                    }}
                  >
                    Similar Product
                  </MenuItem>
                </Menu>
              )}
            </div>
          </ProductImageContainer>
          <div className="flex flex-1 flex-col gap-2 px-4">
            {showBadge && (
              <div className="flex flex-row flex-wrap gap-2">
                {!!product.discount && hasStock && (
                  <ProductsCardBadge error>
                    -{product.discount}%
                  </ProductsCardBadge>
                )}
                {isFreeShipping && (
                  <ProductsCardBadge>Free Shipping</ProductsCardBadge>
                )}
              </div>
            )}
            <div className="flex items-center">
              <span className="sr-only">
                {rating}
                out of 5
              </span>
              <Star
                size={14}
                className="mr-1 text-warning-main"
                weight="fill"
              />
              <Typography
                className="mr-4  text-xs/none font-semibold"
                component="span"
              >
                {rating}
              </Typography>

              <ChatCircle
                size={14}
                className="mr-1 text-grey-dark"
                weight="fill"
              />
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
            <Typography className="text-xs/none font-semibold md:text-sm/tight">
              {product.name}
            </Typography>
            <div className="flex items-center gap-2">
              <Typography
                className={`text-sm/snug font-semibold md:text-xl/normal ${
                  product.discount ? 'text-error-main' : 'text-text-primary'
                }`}
                component="span"
              >
                {price}
              </Typography>
              {!!product.discount && (
                <Typography
                  component="span"
                  className="text-xs/normal font-normal line-through md:text-sm/normal"
                >
                  {originalPrice}
                </Typography>
              )}
            </div>
            {/* <Typography component="span" className="text-xs"> */}
            {/*   Seller:{' '} */}
            {/*   <NextLink */}
            {/*     href={routes.STORES.INFO(product.store.slug)} */}
            {/*     className="font-semibold text-primary-main underline hover:text-primary-dark" */}
            {/*   > */}
            {/*     {product.store.name} */}
            {/*   </NextLink> */}
            {/* </Typography> */}
          </div>
          {isOpenSimilar?.firstOpen && (
            <SimilarProductsModal
              productId={product.id}
              open={isOpenSimilar?.open}
              onClose={() =>
                setIsOpenSimilar((old) => ({
                  ...old,
                  open: false,
                }))
              }
            />
          )}
        </div>
      </Tooltip>
    </div>
  );
};

export default ProductCard;
