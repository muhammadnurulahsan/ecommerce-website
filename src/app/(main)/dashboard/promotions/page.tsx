import { USER_ROLES } from '@/constants/auth';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { getAccessTokenCookie } from '@/lib/cookies-ssr';
import { getProfile } from '@/services/API/auth/profile';
import { dashboardIndexRedirect } from '@/utils/redirects';
import PromotionsPage from './PromotionsPage';
import { getPromoCodes } from '@/services/API/seller/promo-codes';

export const metadata = {
  title: 'Promotions',
};

const Promotions = async () => {
  const token = getAccessTokenCookie();

  const profile = await getProfile(token);

  if (profile.role !== USER_ROLES.SELLER) {
    return dashboardIndexRedirect();
  }

  const promoCodes = await getPromoCodes(token);

  return (
    <SellerDashboardLayout title="Promotions" mobileBackButton>
      <PromotionsPage promotions={promoCodes} />
    </SellerDashboardLayout>
  );
};

export default Promotions;
