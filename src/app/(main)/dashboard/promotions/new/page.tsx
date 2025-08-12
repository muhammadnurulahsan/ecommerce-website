import { USER_ROLES } from '@/constants/auth';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { getAccessTokenCookie } from '@/lib/cookies-ssr';
import { getProfile } from '@/services/API/auth/profile';
import { dashboardIndexRedirect } from '@/utils/redirects';
import PromoCodeNewUpdate from '@/components/sellerDashboard/PromoCodeNewUpdate';
import routes from '@/constants/routes';

export const metadata = {
  title: 'Create Promotion',
};

const NewPromotion = async () => {
  const token = getAccessTokenCookie();

  const profile = await getProfile(token);

  if (profile.role !== USER_ROLES.SELLER) {
    return dashboardIndexRedirect();
  }

  return (
    <SellerDashboardLayout
      title="Add a New Promo Code"
      mobileTitle="Create Sale"
      desktopBackButton
      mobileBackButton
      backButtonUrl={routes.SELLER_DASHBOARD.PROMOTIONS.LIST}
    >
      <PromoCodeNewUpdate />
    </SellerDashboardLayout>
  );
};

export default NewPromotion;
