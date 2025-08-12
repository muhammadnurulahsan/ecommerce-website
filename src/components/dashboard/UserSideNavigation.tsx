import { ProfileData } from '@/types/user';
import { SideNavigationLinks, SideLink } from './SideNavigationLinks';
import { MobileHeader } from './MobileHeader';
import { DesktopHeader } from './DesktopHeader';
import routes from '@/constants/routes';
import { usePathname } from 'next/navigation';
import { ComponentProps } from 'react';
import { SignOut } from '@phosphor-icons/react';
import { useChats } from '@/hooks/queries/useChats';
import useProfile from '@/hooks/queries/useProfile';
import { CustomContainer } from '@/ui-kit/containers';
import { Typography } from '@/ui-kit/typography';

interface Props {
  profile: ProfileData;
}

// Make a wrapper component for the SideLink to add a counter
// This way it will only re render this component and no all the other links
const NotificationWrapper = (
  props?: Partial<ComponentProps<typeof SideLink>>,
) => {
  const { profile } = useProfile();
  return (
    <SideLink
      item={{
        exact: true,
        label: 'Notification',
        value: routes.DASHBOARD.NOTIFICATIONS,
        counter: profile?.notificationsCount || undefined,
      }}
      // The ...props is required to pass the isMobile prop from SideNavigationLinks
      {...props}
    />
  );
};

const MessagesWrapper = (props?: Partial<ComponentProps<typeof SideLink>>) => {
  const { data } = useChats();
  const count = data?.unreadCount || undefined;
  return (
    <SideLink
      item={{
        exact: true,
        label: 'Messages',
        value: routes.DASHBOARD.MESSAGES.LIST,
        counter: count,
      }}
      // The ...props is required to pass the isMobile prop from SideNavigationLinks
      {...props}
    />
  );
};

const ITEMS = [
  <SideLink
    key="overview"
    item={{
      exact: true,
      label: 'Overview',
      value: routes.DASHBOARD.INDEX,
    }}
  />,
  <SideLink
    key="cart"
    item={{
      value: routes.CART.INDEX,
      label: 'My cart',
    }}
  />,
  <SideLink
    key="orders"
    item={{
      value: routes.DASHBOARD.MY_ORDERS,
      label: 'My orders',
    }}
  />,
  <SideLink
    key="wishlist"
    item={{
      value: routes.WISHLIST.INDEX,
      label: 'My wishlist',
    }}
  />,
  <SideLink
    key="refund"
    item={{
      value: routes.DASHBOARD.REFUND_RETURN,
      label: 'Refund and return',
    }}
  />,
  <NotificationWrapper key="notification" />,
  <MessagesWrapper key="messages" />,
  <SideLink
    key="pm"
    item={{
      value: routes.DASHBOARD.PAYMENT_METHODS,
      label: 'Payment methods',
    }}
  />,
  <SideLink
    key="billing"
    item={{
      value: routes.DASHBOARD.BILLING,
      label: 'Billing addresses',
    }}
  />,
  <SideLink
    key="shipping"
    item={{
      value: routes.DASHBOARD.SHIPPING,
      label: 'Shipping addresses',
    }}
  />,
  <SideLink
    key="sell"
    item={{
      value: routes.SELL.INDEX,
      label: 'Sell with Only Latest',
    }}
  />,
  <SideLink
    key="help"
    item={{
      value: routes.HELP_CENTER,
      label: 'Help center',
    }}
  />,
  <SideLink
    key="logout"
    item={{
      value: routes.LOGOUT.INDEX,
      label: 'Sign out',
      rightIcon: <SignOut />,
      color: 'error',
      avoidNextLink: true,
    }}
    onlyMobile
  />,
];

export const UserSideNavigation = ({ profile }: Props) => {
  const pathname = usePathname();
  const isInDashboard = pathname === routes.DASHBOARD.INDEX;

  return (
    <div
      className={`w-full md:block md:w-auto ${
        isInDashboard ? 'block' : 'hidden'
      }`}
    >
      <MobileHeader profile={profile} />
      <aside className="bg-white md:mr-20 md:mt-10">
        <DesktopHeader profile={profile} />
        <CustomContainer disableMediumPadding disableLargePadding>
          <div className="mb-32 mt-10 flex flex-col gap-y-4">
            <Typography className="text-lg font-semibold" component="h3">
              Account Settings
            </Typography>
            <SideNavigationLinks items={ITEMS} />
          </div>
        </CustomContainer>
      </aside>
    </div>
  );
};
