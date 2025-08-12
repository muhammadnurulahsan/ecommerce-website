import { USER_ROLES } from '@/constants/auth';
import useCart from '@/hooks/queries/customer/useCart';
import useProfile from '@/hooks/queries/useProfile';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import { StorageKeys, setStorageItem } from '@/lib/localStorage';
import { handleRequestError } from '@/lib/request-error';
import { validatePromotionalCode } from '@/services/API/cart';
import { ContainedButton } from '@/ui-kit/buttons';
import { Divider } from '@/ui-kit/divider';
import { Skeleton } from '@/ui-kit/skeleton';
import {
  Badge,
  Box,
  FormControl,
  FormLabel,
  IconButton,
  OutlinedInput,
  Stack,
  Typography,
} from '@mui/material';
import { SxProps, Theme, styled } from '@mui/material/styles';
import { X } from '@phosphor-icons/react/dist/ssr';
import { cx } from 'cva';
import {
  ReactNode,
  forwardRef,
  ComponentProps,
  useRef,
  useState,
  useEffect,
} from 'react';

const LightText = styled(Typography)(({ theme }) => ({
  fontSize: '14px',
  fontWeight: '400',
  lineHeight: '18px',
  color: theme.palette.text.secondary,
}));

const BoldText = styled(Typography)(({ theme }) => ({
  fontSize: '18px',
  fontWeight: '500',
  color: theme.palette.text.primary,
}));

const Container = styled(Box)(({ theme }) => ({
  background: theme.palette.common.white,
  boxShadow:
    '0px 4px 53px rgba(0, 0, 0, 0.04), 0px 0.500862px 6.63642px rgba(0, 0, 0, 0.02)',
  borderRadius: '10px',
  height: 'fit-content',

  [theme.breakpoints.down('sm')]: {
    boxShadow:
      '0px 4px 53px rgba(0, 0, 0, 0), 0px 0.500862px 6.63642px rgba(0, 0, 0, 0)',
  },
}));

const CartBox = ({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
}) => {
  return <Container sx={sx}>{children}</Container>;
};

CartBox.Title = styled('h3')(({ theme }) => ({
  fontSize: '24px',
  fontWeight: '600',
  lineHeight: '28px',
  color: theme.palette.text.primary,
  margin: 0,
}));

CartBox.TextRow = function TextRow({
  title,
  text,
  loading = false,
  sx,
  textColor = 'text.primary',
  onRemove,
}: {
  title: ReactNode;
  text: ReactNode;
  loading?: boolean;
  sx?: SxProps<Theme>;
  textColor?: string;
  onRemove?: () => void;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...sx,
      }}
    >
      <Badge
        badgeContent={
          onRemove ? (
            <IconButton size="small" color="error" onClick={onRemove}>
              <X size={12} />
            </IconButton>
          ) : (
            ''
          )
        }
      >
        <LightText>{title}</LightText>
      </Badge>
      <LightText sx={{ color: textColor }}>
        {loading ? <Skeleton width="40px" height="18px" /> : text}
      </LightText>
    </Box>
  );
};

CartBox.TextRowBold = function TextRowBold({
  title,
  text,
  loading = false,
  sx,
}: {
  title: ReactNode;
  text: ReactNode;
  loading?: boolean;
  sx?: SxProps<Theme>;
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        ...sx,
      }}
    >
      <BoldText>{title}</BoldText>
      <BoldText sx={{ fontWeight: '600', minWidth: '40px' }}>
        {loading ? <Skeleton width="40px" /> : text}
      </BoldText>
    </Box>
  );
};

CartBox.Content = function Content({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <Stack spacing="24px" sx={{ padding: '24px', ...sx }}>
      {children}
    </Stack>
  );
};

CartBox.Header = function Header({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <>
      <Box sx={{ padding: '24px', ...sx }}>{children}</Box>
      <Divider />
    </>
  );
};

CartBox.Footer = function Footer({
  children,
  sx,
}: {
  children: ReactNode;
  sx?: SxProps<Theme>;
}) {
  return (
    <>
      <Box
        sx={{
          padding: '0 24px',
        }}
      >
        <Divider />
      </Box>
      <Box
        sx={{
          padding: '24px',
          ...sx,
        }}
      >
        {children}
      </Box>
    </>
  );
};

CartBox.PromoCodeForm = function PromoCodeForm({
  appliedCodeMutate: pricesMutate,
}: {
  appliedCodeMutate: () => void;
}) {
  const user = useProfile();
  const { cartArray } = useCart();
  const openLogin = useAuthModalStore((state) => state.open);
  const [status, setStatus] = useState<'LOADING' | 'SUCCESS' | 'DEFAULT'>(
    'DEFAULT',
  );
  const promoCodeInput = useRef<HTMLInputElement>(null);

  const isAddPromoCodeDisabled =
    Boolean(user.isLoggedIn && user.profile?.role === USER_ROLES.SELLER) ||
    !cartArray?.length;

  const handleApply = async () => {
    if (!cartArray?.length) return;

    const promotionalCode = promoCodeInput.current?.value;

    if (!promotionalCode) return;

    if (!user.isLoggedIn || !user.profile) {
      return openLogin('login');
    }

    setStatus('LOADING');
    try {
      const res = await validatePromotionalCode(
        cartArray.map((i) => ({
          productId: i.product_id,
          quantity: i.quantity,
          selected: i.selected,
        })),
        promotionalCode,
      );

      if (res) {
        setStorageItem(
          StorageKeys.COUPON,
          {
            code: promotionalCode,
          },
          sessionStorage,
        );
        pricesMutate();
        promoCodeInput.current.value = '';
        setStatus('SUCCESS');
      }
    } catch (error) {
      handleRequestError(error);
      setStatus('DEFAULT');
    }
  };

  useEffect(() => {
    if (status === 'SUCCESS') {
      setTimeout(() => {
        setStatus('DEFAULT');
      }, 2000);
    }
  }, [status]);

  return (
    <FormControl className="w-full">
      <FormLabel
        sx={{
          marginBottom: '16px',
          fontSize: '14px',
          fontWeight: '400',
          lineHeight: '16px',
          color: 'text.secondary',
        }}
        htmlFor="promotional-code"
      >
        Promotional Code
      </FormLabel>

      <div className="flex">
        <OutlinedInput
          id="promotional-code"
          sx={{ width: '100%', height: '40px' }}
          inputRef={promoCodeInput}
          disabled={isAddPromoCodeDisabled}
        />
        <ContainedButton
          type="button"
          disabled={isAddPromoCodeDisabled}
          onClick={handleApply}
          loading={status === 'LOADING'}
          color={status === 'SUCCESS' ? 'success' : 'primary'}
          className="ml-4 h-[34px] min-w-[130px] text-[14px] font-normal sm:w-[136px] lg:w-[119px]"
        >
          {status === 'SUCCESS' && 'Applied!'}
          {status !== 'SUCCESS' && 'Apply'}
        </ContainedButton>
      </div>
    </FormControl>
  );
};

CartBox.MainButton = forwardRef<
  HTMLButtonElement,
  ComponentProps<typeof ContainedButton>
>(function MainButton({ className, ...props }, ref) {
  return (
    <ContainedButton
      className={cx('h-12 w-full text-[15px] font-semibold', className)}
      {...props}
      ref={ref}
    />
  );
});

export default CartBox;
