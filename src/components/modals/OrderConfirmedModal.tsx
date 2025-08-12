import { ModalContainer, ModalCardContainer } from '@/ui-kit/containers';
import { ContainedButton } from '@/ui-kit/buttons';
import {
  Box,
  Grid,
  Stack,
  Typography as MuiTypography,
  Link as MuiLink,
} from '@mui/material';
import { styled } from '@mui/material/styles';
import Image from 'next/image';
import Link from 'next/link';
import { usePriceCalculator } from '@/hooks/usePriceCalculator';
import { ConfirmCheckoutResponse } from '@/services/API/checkout';
import routes from '@/constants/routes';
import { formatAddress, formatOrderDate } from '@/utils/formatters';
import { Fragment, useMemo } from 'react';
import { formatPrice } from '@/utils/currency';
import {
  useActualCurrency,
  useUserPreferencesStore,
} from '@/hooks/stores/useUserPreferencesStore';
import { useCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { Divider } from '@/ui-kit/divider';
import { Typography } from '@/ui-kit/typography';
import {
  getProductFirstImage,
  getProductHasDefaultVariant,
} from '@/utils/products';

type OrderInfo = Pick<
  ConfirmCheckoutResponse['data'],
  'orders' | 'shipping' | 'paymentMethod' | 'pricing' | 'successProducts'
> & {
  promoCode: string | null;
};

export interface OrderConfirmedModalProps {
  open: boolean;
  onClose: () => void;
  orderInfo: OrderInfo | null;
  isGuest: boolean;
}

type OrderedProductProps =
  ConfirmCheckoutResponse['data']['successProducts'][0];

const ProductContainer = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: '16px',
  marginBottom: '24px',
  [theme.breakpoints.down('sm')]: {
    gap: '10px',
  },
}));

const ProductImageHolder = styled(Box)(({ theme }) => ({
  position: 'relative',
  height: '96px',
  width: '96px',
  borderRadius: '10px',
  overflow: 'hidden',
  [theme.breakpoints.down('sm')]: { height: '80px', width: '80px' },
}));

const ProductInfo = styled(Stack)(({ theme }) => ({
  justifyContent: 'space-between',
  flexDirection: 'row',
  flex: 1,
  [theme.breakpoints.down('sm')]: {},
}));

const StyledFlexBox = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'space-between',
  [theme.breakpoints.down('sm')]: {},
}));

const Desktop = styled(Box)(({ theme }) => ({
  display: 'flex',
  alignItems: 'flex-start',
  [theme.breakpoints.down('sm')]: { display: 'none' },
}));

const Mobile = styled(Box)(({ theme }) => ({
  display: 'none',
  [theme.breakpoints.down('sm')]: { display: 'flex', alignItems: 'center' },
}));

const OrderedProduct = ({
  product,
  quantity,
  variant,
}: OrderedProductProps) => {
  const currency = useActualCurrency();
  const converter = useCurrencyConverter();
  const { priceFormatted, totalFormatted } = usePriceCalculator(
    [
      {
        price: variant.price,
        discount: product.discount,
        quantity,
      },
    ],
    {
      currency: currency ?? undefined,
      exchangeRate: converter(1, {
        from: product.currency,
        to: currency,
      }),
      shouldRound: true,
    },
  );

  const hasDiscount = !!product?.discount;

  return (
    <ProductContainer>
      <ProductImageHolder>
        <Image
          src={getProductFirstImage(product.images)?.url || ''}
          fill
          alt="Product Image"
          className="object-cover"
          sizes="96px"
        />
      </ProductImageHolder>
      <ProductInfo>
        <Stack sx={{ justifyContent: 'space-between' }}>
          <div className="flex flex-col gap-1">
            <Typography className="text-sm/none font-medium md:text-lg/snug">
              {product.name}
            </Typography>
            {variant && !getProductHasDefaultVariant([variant]) && (
              <Typography className="text-xs/none md:text-sm/none">
                {variant.title}
              </Typography>
            )}
          </div>
          <Mobile mt={1}>
            <MuiTypography
              fontSize={16}
              fontWeight={600}
              lineHeight="19px"
              component="span"
            >
              {totalFormatted}
            </MuiTypography>
            {hasDiscount && (
              <MuiTypography
                fontSize={12}
                lineHeight="18px"
                sx={{
                  marginLeft: '8px',
                  textDecoration: 'line-through',
                }}
              >
                {priceFormatted}
              </MuiTypography>
            )}
          </Mobile>
          <MuiTypography
            mt={1}
            fontSize={14}
            color="text.secondary"
            lineHeight="16px"
          >
            Qty: {quantity}
          </MuiTypography>
        </Stack>
        <Desktop>
          <MuiTypography fontSize={18} fontWeight={600} lineHeight="22px">
            {totalFormatted}
          </MuiTypography>
          {hasDiscount && (
            <MuiTypography
              fontSize={14}
              lineHeight="18px"
              sx={{
                marginLeft: '8px',
                textDecoration: 'line-through',
              }}
            >
              {priceFormatted}
            </MuiTypography>
          )}
        </Desktop>
      </ProductInfo>
    </ProductContainer>
  );
};

const OrderConfirmedModal = ({
  open,
  onClose,
  orderInfo,
  isGuest,
}: OrderConfirmedModalProps): JSX.Element => {
  const prefCurrency = useUserPreferencesStore((s) => s.currency);
  const {
    priceFormatted,
    totalFormatted,
    discountFormatted,
    shippingFormatted,
    promoDiscountFormatted,
  } = useMemo<{
    priceFormatted: string;
    totalFormatted: string;
    discountFormatted: string;
    shippingFormatted: string;
    promoDiscountFormatted: string;
  }>(() => {
    return {
      priceFormatted: formatPrice(orderInfo?.pricing?.subtotal ?? 0, {
        currency: prefCurrency,

        shouldRound: true,
      }),
      totalFormatted: formatPrice(orderInfo?.pricing?.total ?? 0, {
        currency: prefCurrency,
        shouldRound: true,
      }),
      discountFormatted: formatPrice(orderInfo?.pricing?.discounted ?? 0, {
        currency: prefCurrency,
        shouldRound: true,
      }),
      shippingFormatted: formatPrice(orderInfo?.pricing?.shipping ?? 0, {
        currency: prefCurrency,
        shouldRound: true,
      }),
      promoDiscountFormatted: formatPrice(
        orderInfo?.pricing?.promoCodeDiscounted ?? 0,
        {
          currency: prefCurrency,
          shouldRound: true,
        },
      ),
    };
  }, [orderInfo?.pricing, prefCurrency]);

  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalCardContainer
        sx={{ '& > div': { paddingInline: '24px' } }}
        title="Your Order Confirmed!"
      >
        <Divider className="my-6" />
        <Grid container spacing={2}>
          <Grid item md={3} xs={4}>
            <MuiTypography
              mb={1}
              fontSize={14}
              lineHeight="16px"
              color="text.secondary"
            >
              Order Date
            </MuiTypography>
            <MuiTypography fontSize={16} lineHeight="24px">
              {formatOrderDate()}
            </MuiTypography>
          </Grid>
          <Grid item md={3} xs={4}>
            <MuiTypography
              mb={1}
              fontSize={14}
              lineHeight="16px"
              color="text.secondary"
            >
              Order Number
            </MuiTypography>
            <MuiTypography fontSize={16} lineHeight="24px">
              {orderInfo?.orders.map((o) => (
                <Fragment key={o.id}>
                  <span>{o.orderNumber ?? o.id}</span>
                  <br />
                </Fragment>
              ))}
            </MuiTypography>
          </Grid>
          <Grid item md={3} xs={4}>
            <MuiTypography
              mb={1}
              fontSize={14}
              lineHeight="16px"
              color="text.secondary"
            >
              Payment
            </MuiTypography>
            {orderInfo?.paymentMethod && (
              <MuiTypography fontSize={16} lineHeight="24px">
                {orderInfo?.paymentMethod?.card?.brand} -{' '}
                {orderInfo?.paymentMethod?.card?.last4}
              </MuiTypography>
            )}
          </Grid>
          <Grid item md={3} xs={12}>
            <MuiTypography
              mb={1}
              fontSize={14}
              lineHeight="16px"
              color="text.secondary"
            >
              Address
            </MuiTypography>
            <MuiTypography fontSize={16} lineHeight="24px">
              {formatAddress({
                addressOne: orderInfo?.shipping?.addressOne || '',
                city: orderInfo?.shipping?.city || '',
                state: orderInfo?.shipping?.state.name || '',
                zipCode: orderInfo?.shipping?.zipCode || '',
              })}
            </MuiTypography>
          </Grid>
        </Grid>
        <Divider className="my-6" />
        {orderInfo?.successProducts?.map((p) => {
          return (
            <OrderedProduct
              product={p.product}
              quantity={p.quantity}
              variant={p.variant}
              key={`${p.product.id satisfies number} - ${
                p.variant.id satisfies number
              }`}
            />
          );
        })}
        <Divider className="my-6" />
        <Box>
          <StyledFlexBox>
            <MuiTypography
              sx={{ fontSize: { xs: '16px', md: '18px' }, fontWeight: 500 }}
            >
              Subtotal
            </MuiTypography>
            <MuiTypography fontSize={18} fontWeight={600}>
              {priceFormatted}
            </MuiTypography>
          </StyledFlexBox>
          <StyledFlexBox mt={2}>
            <MuiTypography
              sx={{ fontSize: { xs: '16px', md: '18px' }, fontWeight: 500 }}
            >
              Discount
            </MuiTypography>
            <MuiTypography fontSize={18} fontWeight={600} color="error.main">
              -{discountFormatted}
            </MuiTypography>
          </StyledFlexBox>
          {orderInfo?.promoCode && (
            <StyledFlexBox mt={2}>
              <MuiTypography
                sx={{ fontSize: { xs: '16px', md: '18px' }, fontWeight: 500 }}
              >
                Promotional Code ({orderInfo?.promoCode})
              </MuiTypography>
              <MuiTypography
                fontSize={18}
                fontWeight={600}
                color="primary.main"
              >
                -{promoDiscountFormatted}
              </MuiTypography>
            </StyledFlexBox>
          )}
          <StyledFlexBox mt={2}>
            <MuiTypography
              sx={{ fontSize: { xs: '16px', md: '18px' }, fontWeight: 500 }}
            >
              Shipping & Handling
            </MuiTypography>
            <MuiTypography fontSize={18} fontWeight={600}>
              {shippingFormatted}
            </MuiTypography>
          </StyledFlexBox>
          <Divider className="my-6" />
          <StyledFlexBox>
            <MuiTypography
              sx={{ fontSize: { xs: '16px', md: '18px' }, fontWeight: 500 }}
            >
              Total
            </MuiTypography>
            <MuiTypography fontSize={24} fontWeight={600}>
              {totalFormatted}
            </MuiTypography>
          </StyledFlexBox>
        </Box>
        <Divider className="my-6" />
        <MuiTypography
          mb={3}
          sx={{
            fontSize: { md: '18px', xs: '12px' },
            marginBottom: { md: '24px', xs: '40px' },
            lineHeight: { md: '28px', xs: '19px' },
          }}
        >
          If you have any questions, you can contact our{' '}
          <Link href="#" passHref legacyBehavior>
            <MuiLink underline="none">support service</MuiLink>
          </Link>
          . You will receive a duplicate of your order by email.
          {!isGuest && (
            <>
              You can track your order on the{' '}
              <Link href={routes.DASHBOARD.MY_ORDERS} passHref legacyBehavior>
                <MuiLink underline="none">order status page</MuiLink>
              </Link>
            </>
          )}
          . Thank you for choosing Only Latest.
        </MuiTypography>
        <Box sx={{ display: 'flex', justifyContent: 'center' }}>
          <Link href={routes.INDEX} passHref legacyBehavior>
            <ContainedButton
              size="large"
              className="md:max-w-[322px]"
              fullWidth
            >
              Return to Shopping
            </ContainedButton>
          </Link>
        </Box>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default OrderConfirmedModal;
