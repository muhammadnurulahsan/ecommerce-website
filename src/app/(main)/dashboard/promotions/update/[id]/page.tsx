import { USER_ROLES } from '@/constants/auth';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { getAccessTokenCookie } from '@/lib/cookies-ssr';
import { getProfile } from '@/services/API/auth/profile';
import { dashboardIndexRedirect } from '@/utils/redirects';
import { PromotionalCode } from '@/types/promotional-code';
import { notFound } from 'next/navigation';
import { getPromoCode } from '@/services/API/seller/promo-codes';
import PromoCodeNewUpdate from '@/components/sellerDashboard/PromoCodeNewUpdate';
import routes from '@/constants/routes';

export const metadata = {
  title: 'Update Promotion',
};

const UpdatePromotion = async ({ params }: { params: { id: string } }) => {
  const token = getAccessTokenCookie();

  const profile = await getProfile(token);

  if (profile.role !== USER_ROLES.SELLER) {
    return dashboardIndexRedirect();
  }

  let promoCode: PromotionalCode | null = null;

  try {
    promoCode = await getPromoCode(Number(params.id), token);
  } catch (error) {
    return notFound();
  }

  return (
    <SellerDashboardLayout
      title="Update Promotion"
      mobileTitle="Update Sale"
      desktopBackButton
      mobileBackButton
      backButtonUrl={routes.SELLER_DASHBOARD.PROMOTIONS.LIST}
    >
      <PromoCodeNewUpdate isEdit promoCode={promoCode} />
    </SellerDashboardLayout>
  );
};

export default UpdatePromotion;
