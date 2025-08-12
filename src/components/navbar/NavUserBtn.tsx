import dynamic from 'next/dynamic';
import { usePathname } from 'next/navigation';
import routes from '@/constants/routes';
import usePopper from '@/hooks/usePopper';
import { Popover } from '@mui/material';
import { USER_ROLES } from '@/constants/auth';
import { ReactNode, useId, useMemo, useState } from 'react';
import useProfile from '@/hooks/queries/useProfile';
import { useChats } from '@/hooks/queries/useChats';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import {
  Button,
  ContainedButton,
  IconButton,
  OutlinedButton,
} from '@/ui-kit/buttons';
import { useNavigationEvent } from '@/hooks/useNavigationEvent';
import {
  Bell,
  CaretRight,
  ClockClockwise,
  EnvelopeSimple,
  Heart,
  House,
  Question,
  SignOut,
  User,
  X,
} from '@phosphor-icons/react/dist/ssr';
import NavIconBtn from './NavIconBtn';
import { Skeleton } from '@/ui-kit/skeleton';
import { Typography } from '@/ui-kit/typography';
import { Divider } from '@/ui-kit/divider';
import Link from 'next/link';
import { ConditionalWrapper } from '@/ui-kit/containers';

interface NavUserBtnProps {
  variant?: 'default' | 'mobile';
  showBackdrop?: () => void;
  hideBackdrop?: () => void;
}

const SupportRequestModal = dynamic(
  () => import('@/components/modals/SupportRequestModal'),
);

const StyledCounter = ({ children }: { children: ReactNode }) => {
  return (
    <span className="flex h-5 w-5 items-center justify-center rounded-full bg-error-main text-sm/none text-white">
      {children}
    </span>
  );
};

const ListItem = ({
  icon,
  title,
  showCaret = true,
  link,
  onClick,
  count,
}: {
  icon: ReactNode;
  title: string;
  showCaret?: boolean;
  link?: string;
  onClick?: () => void;
  count?: number;
}) => {
  return (
    <li>
      <ConditionalWrapper
        condition={!!link}
        wrapper={(children) => (
          <Link
            href={link as string}
            className="flex w-full items-center justify-between py-4"
          >
            {children}
          </Link>
        )}
        elseWrapper={(children) => (
          <button
            onClick={onClick}
            className="flex w-full items-center justify-between py-4"
          >
            {children}
          </button>
        )}
      >
        <>
          <div className="flex items-center gap-2">
            {icon}
            <Typography className="text-base/normal font-medium">
              {title}
            </Typography>
            {!!count && <StyledCounter>{count}</StyledCounter>}
          </div>
          {showCaret && (
            <CaretRight size={18} className="text-text-secondary" />
          )}
        </>
      </ConditionalWrapper>
    </li>
  );
};

const GetHelpItem = ({
  isLoggedIn,
  openLogin,
}: {
  isLoggedIn: boolean;
  openLogin: () => void;
}) => {
  const [openSupport, setOpenSupport] = useState(false);
  return (
    <>
      <SupportRequestModal
        open={openSupport}
        onClose={() => setOpenSupport(false)}
      />
      <ListItem
        icon={<Question size={18} />}
        showCaret
        title="Get Help"
        onClick={() => {
          if (!isLoggedIn) {
            return openLogin();
          }
          setOpenSupport(true);
        }}
      />
    </>
  );
};

const NavUserBtn = ({
  variant = 'default',
  showBackdrop,
  hideBackdrop,
}: NavUserBtnProps) => {
  const id = useId();
  const {
    handleClick,
    open: isOpenPopper,
    id: popperId,
    anchorEl,
    handleClose,
  } = usePopper(`${id}-navbar-popper`);

  const open = useAuthModalStore((state) => state.open);

  const { profile, isLoading, isLoggedIn } = useProfile();
  const { data } = useChats();

  const unreadMessages = useMemo(
    () => data?.unreadCount ?? 0,
    [data?.unreadCount],
  );
  const pathname = usePathname();
  const isInDashboard = pathname.includes(routes.DASHBOARD.INDEX);
  const isMobile = variant === 'mobile';

  const onClose = () => {
    handleClose();
    hideBackdrop?.();
  };

  useNavigationEvent(() => {
    onClose();
  });

  const openLogin = () => open('login');

  const isCustomer = profile?.role === USER_ROLES.USER;
  // const isSeller = profile?.role === USER_ROLES.SELLER;
  const isSellerOrCustomer =
    profile?.role === USER_ROLES.SELLER || profile?.role === USER_ROLES.USER;
  const isAdminOrSuperAdmin =
    profile?.role === USER_ROLES.ADMIN ||
    profile?.role === USER_ROLES.SUPER_ADMIN;

  return (
    <div>
      {isLoading ? (
        <Skeleton variant="rounded" height={24} width={24} />
      ) : (
        <NavIconBtn
          count={unreadMessages + (profile?.notificationsCount ?? 0)}
          aria-describedby={popperId}
          color={isInDashboard || isMobile ? 'primary' : 'default'}
          icon={
            <User
              size={24}
              {...(isInDashboard
                ? {
                    weight: 'fill',
                    className: 'text-primary-main',
                  }
                : {})}
            />
          }
          onClick={(e) => {
            showBackdrop?.();
            handleClick(e);
          }}
        />
      )}

      <Popover
        anchorEl={anchorEl}
        id={popperId}
        open={isOpenPopper}
        onClose={onClose}
        // disablePortal is needed so the opened categories list of NavbarCategories doesn't close when clicking on the user button
        disablePortal
        elevation={0}
        anchorOrigin={{
          vertical: 'bottom',
          horizontal: 'left',
        }}
        transformOrigin={{
          vertical: 'top',
          horizontal: 'left',
        }}
        classes={{
          paper: 'mt-8 md:mt-10 bg-transparent w-full md:w-[340px]',
        }}
      >
        <div className="flex flex-col gap-[18px] rounded-lg bg-white px-4 py-6 shadow-[0px_0.501px_6.636px_0px_rgba(0,0,0,0.02),0px_4px_53px_0px_rgba(0,0,0,0.04)]">
          <div className="flex items-center justify-between">
            <Typography className="text-xl/normal font-semibold">
              {profile?.firstName ? `Hi ${profile.firstName}` : 'Hi'}, nice to
              see you!
            </Typography>
            <IconButton
              className="text-text-secondary"
              aria-label="Close"
              onClick={onClose}
            >
              <X size={18} weight="bold" />
            </IconButton>
          </div>
          <ul>
            {!isAdminOrSuperAdmin && (
              <ListItem
                icon={<House size={18} />}
                title={'Dashboard'}
                showCaret
                onClick={() => {
                  if (!isLoggedIn) {
                    openLogin();
                  }
                }}
                {...(isLoggedIn && {
                  link: isCustomer
                    ? routes.DASHBOARD.INDEX
                    : routes.SELLER_DASHBOARD.INDEX,
                  title: isCustomer ? 'Profile' : 'Dashboard',
                  icon: isCustomer ? <User size={18} /> : <House size={18} />,
                })}
              />
            )}
            {!isAdminOrSuperAdmin && (
              <ListItem
                icon={<ClockClockwise size={18} />}
                showCaret
                title="Purchase History"
                onClick={() => {
                  if (!isLoggedIn) {
                    openLogin();
                  }
                }}
                {...(isLoggedIn && {
                  link: isCustomer
                    ? routes.DASHBOARD.MY_ORDERS
                    : routes.SELLER_DASHBOARD.ORDERS.LIST,
                  title: isCustomer ? 'Purchase History' : 'Orders',
                })}
              />
            )}

            {!isLoggedIn && !isAdminOrSuperAdmin && (
              <ListItem
                icon={<User size={18} />}
                showCaret
                title="Profile"
                onClick={() => {
                  openLogin();
                }}
              />
            )}
            {Boolean(isCustomer || !isLoggedIn) && (
              <ListItem
                icon={<Heart size={18} />}
                showCaret
                title="Wish List"
                onClick={() => {
                  if (!isLoggedIn) {
                    openLogin();
                  }
                }}
                {...(isLoggedIn && {
                  link: routes.WISHLIST.INDEX,
                })}
              />
            )}
            {isSellerOrCustomer && (
              <ListItem
                icon={<EnvelopeSimple size={18} />}
                showCaret
                title="Messages"
                count={unreadMessages}
                onClick={() => {
                  if (!isLoggedIn) {
                    openLogin();
                  }
                }}
                {...(isLoggedIn && {
                  link: isCustomer
                    ? routes.DASHBOARD.MESSAGES.LIST
                    : routes.SELLER_DASHBOARD.MESSAGES,
                })}
              />
            )}
            {isSellerOrCustomer && (
              <ListItem
                icon={<Bell size={18} />}
                showCaret
                title="Notifications"
                count={profile?.notificationsCount}
                onClick={() => {
                  if (!isLoggedIn) {
                    openLogin();
                  }
                }}
                {...(isLoggedIn && {
                  link: isCustomer
                    ? routes.DASHBOARD.NOTIFICATIONS
                    : routes.SELLER_DASHBOARD.NOTIFICATION,
                })}
              />
            )}
            {Boolean(!isAdminOrSuperAdmin) && (
              <GetHelpItem isLoggedIn={isLoggedIn} openLogin={openLogin} />
            )}
            {isLoggedIn && (
              <ListItem
                title="Sign Out"
                icon={<SignOut size={18} />}
                onClick={() => (window.location.href = routes.LOGOUT.INDEX)}
              />
            )}
          </ul>
          {!isLoggedIn && (
            <>
              <div className="flex gap-3">
                <ContainedButton
                  fullWidth
                  onClick={() => {
                    open('register');
                  }}
                >
                  Sign Up
                </ContainedButton>
                <OutlinedButton fullWidth onClick={openLogin}>
                  Log In
                </OutlinedButton>
              </div>
              <Divider flexItem />

              <Link href={routes.SELL.INDEX} passHref legacyBehavior>
                <Button className="min-h-0 p-0" variant="text">
                  Start selling with Onlylatest
                </Button>
              </Link>
            </>
          )}
        </div>
      </Popover>
    </div>
  );
};

export default NavUserBtn;
