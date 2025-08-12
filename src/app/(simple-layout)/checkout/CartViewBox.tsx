'use client';
import CartBox from '@/components/cart/CartBox';
import useCart from '@/hooks/queries/customer/useCart';
import { useCartPrice } from '@/hooks/queries/customer/useCartPrice';
import { calculatePrice, formatPrice } from '@/utils/currency';
import { Box, Badge, Typography as MuiTypography } from '@mui/material';
import { styled } from '@mui/material/styles';
import Image from 'next/image';
import { useMemo } from 'react';
import { useCartDeliveryTime } from '@/hooks/queries/customer/useCartDeliveryTime';
import { getProductDeliveryText } from '@/utils/products/delivery-time';
import { useExchangeRates } from '@/hooks/queries/useExchangeRates';
import { Cart } from '@/types/cart';
import { useCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { useActualCurrency } from '@/hooks/stores/useUserPreferencesStore';
import { removePromotionalCodeFromStorage } from '@/lib/localStorage';
import useAppliedPromoCode from '@/hooks/queries/customer/useAppliedPromoCode';
import { Divider } from '@/ui-kit/divider';
import { Typography } from '@/ui-kit/typography';
import {
  getProductFirstImage,
  getProductHasDefaultVariant,
} from '@/utils/products';

const ProductImageHolder = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: '64px',
  width: '64px',
  borderRadius: '10px',
  overflow: 'hidden',
  [theme.breakpoints.down('sm')]: {
    height: '54px',
    width: '54px',
  },
}));

interface CartViewBoxProps {
  activeStep?: number;
  shippingCountryIso2?: string;
}

const CartItems = ({
  shippingCountryIso2,
  cartArray,
}: Pick<CartViewBoxProps, 'shippingCountryIso2'> & {
  cartArray: Cart;
}) => {
  const { data: deliveryTimes } = useCartDeliveryTime(
    cartArray,
    shippingCountryIso2,
  );
  const currency = useActualCurrency();
  const converter = useCurrencyConverter();

  return cartArray?.map((item, index) => {
    const deliveryTime =
      deliveryTimes?.find((time) => time.id === item.product_id) ?? null;
    const rate = converter(1, {
      from: item?.product?.currency,
      to: currency,
    });

    const prices = calculatePrice({
      price: item?.variant.price,
      discount: item?.product.discount,
      quantity: item?.quantity,
      exchangeRate: rate,
    });

    const deliveryText = getProductDeliveryText(deliveryTime);

    return (
      <div
        key={index}
        className={`grid grid-cols-[54px_1fr] gap-4 md:grid-cols-[64px_1fr] ${
          index !== 0 ? 'mt-6' : 'mt-0'
        }`}
      >
        <Badge
          badgeContent={item?.quantity}
          color="secondary"
          sx={{
            '& .MuiBadge-badge': {
              backgroundColor: '#96A2C1',
            },
          }}
        >
          <ProductImageHolder>
            <Image
              src={getProductFirstImage(item.product.images)?.url || ''}
              fill
              alt={`${item.product.name} - image`}
              className="object-cover"
              sizes={'64px'}
            />
          </ProductImageHolder>
        </Badge>

        <div className="flex flex-col justify-between">
          <div className="flex flex-col gap-1">
            <Typography className="text-sm/none font-medium md:text-lg/snug">
              {item?.product?.name}
            </Typography>
            {item.variant && !getProductHasDefaultVariant([item.variant]) && (
              <Typography className="text-xs/none md:text-sm/none">
                {item.variant.title}
              </Typography>
            )}
          </div>
          {Boolean(
            deliveryTime?.deleted ||
              !deliveryTime?.canDeliver ||
              deliveryTime.outOfStock,
          ) && (
            <MuiTypography
              sx={{
                fontWeight: '600',
                fontSize: '14px',
                lineHeight: '16px',
                color: 'error.main',
              }}
            >
              {deliveryText.text}
            </MuiTypography>
          )}

          <div className="flex items-center gap-2">
            <div className="flex items-end gap-2">
              <MuiTypography className="text-xs/none md:text-sm/none">
                {/* {isLoadingRate && <Skeleton width={70} />} */}
                {/* {!isLoadingRate && formatPrice(prices.total, { currency })} */}

                {formatPrice(prices.total, { currency, shouldRound: true })}
              </MuiTypography>
              {!!item.product.discount && (
                <MuiTypography className="text-xs/none text-text-secondary line-through md:text-sm/none">
                  {/* {isLoadingRate && <Skeleton width={50} />} */}
                  {/* {!isLoadingRate && formatPrice(prices.subtotal)} */}
                  {formatPrice(prices.subtotal, {
                    currency,
                    shouldRound: true,
                  })}
                </MuiTypography>
              )}
            </div>
            {!!item.quantity && item.quantity > 1 && (
              <>
                <Divider orientation="vertical" />
                <MuiTypography className="text-xs/none text-text-secondary">
                  Each {/* {isLoadingRate && ( */}
                  {/*   <Skeleton width={40} className="inline-block" /> */}
                  {/* )} */}
                  {/* {!isLoadingRate && formatPrice(prices.unitPrice)} */}
                  {formatPrice(prices.unitPrice, {
                    currency,
                    shouldRound: true,
                  })}
                </MuiTypography>
              </>
            )}
          </div>
        </div>
      </div>
    );
  });
};

const CartViewBox = ({ shippingCountryIso2 }: CartViewBoxProps) => {
  const { cartArray, isLoading: isLoadingCart } = useCart(true);
  const { actualCurrency } = useExchangeRates();

  const { promoCode, mutate: mutateAppliedCode } = useAppliedPromoCode();

  const { data: cartPrice, isLoading: isLoadingPrice } = useCartPrice(
    cartArray ?? null,
    {
      country: shippingCountryIso2,
      currency: actualCurrency,
      promoCode,
    },
  );
  const { price, discount, shipping, total, promoDiscount } = useMemo(() => {
    const price = formatPrice(cartPrice?.prices.subtotal ?? 0, {
      currency: actualCurrency,
      shouldRound: true,
    });
    const discount = formatPrice(cartPrice?.prices.discounted ?? 0, {
      currency: actualCurrency,
      shouldRound: true,
    });
    const shipping = formatPrice(cartPrice?.prices.shipping ?? 0, {
      currency: actualCurrency,
      shouldRound: true,
    });

    const total = formatPrice(cartPrice?.prices.total ?? 0, {
      currency: actualCurrency,
      shouldRound: true,
    });
    const promoDiscount = formatPrice(
      cartPrice?.prices.promoCodeDiscounted ?? 0,
      {
        currency: actualCurrency,
        shouldRound: true,
      },
    );

    return {
      price,
      discount,
      total,
      shipping,
      promoDiscount,
    };
  }, [
    actualCurrency,
    cartPrice?.prices.discounted,
    cartPrice?.prices.promoCodeDiscounted,
    cartPrice?.prices.shipping,
    cartPrice?.prices.subtotal,
    cartPrice?.prices.total,
  ]);

  const loadingPrice = isLoadingCart || isLoadingPrice;

  return (
    <div>
      <CartItems
        cartArray={cartArray ?? []}
        shippingCountryIso2={shippingCountryIso2}
      />
      <Divider light className="my-6" />
      <div className="mb-6">
        <CartBox.PromoCodeForm appliedCodeMutate={() => mutateAppliedCode()} />
      </div>
      <div className="space-y-6">
        <CartBox.TextRow title="Subtotal" loading={loadingPrice} text={price} />
        <CartBox.TextRow
          title="Discount"
          loading={loadingPrice}
          text={discount}
          textColor="error.main"
        />
        {promoCode && promoDiscount ? ( // we don't matter to show it even if it's zero
          <CartBox.TextRow
            title={`Promotional Code (${promoCode})`}
            loading={loadingPrice}
            text={promoDiscount}
            textColor="primary.main"
            onRemove={() => {
              removePromotionalCodeFromStorage();
              mutateAppliedCode();
            }}
          />
        ) : null}
        <CartBox.TextRow
          title="Shipping & Handling"
          loading={loadingPrice}
          text={shipping}
        />
        <CartBox.TextRowBold
          title="Total Price"
          loading={loadingPrice}
          text={total}
        />
      </div>
    </div>
  );
};

export default CartViewBox;
