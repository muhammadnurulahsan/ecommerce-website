import SellerPolicySettings from '@/components/sellerDashboard/SellerPolicySettings';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { getAccessTokenCookie } from '@/lib/cookies-ssr';
import { getReturnPolicies } from '@/services/API/seller/return-policies';

export const metadata = {
  title: 'Policy Settings',
};

const SellerPoliciesSetting = async () => {
  const token = getAccessTokenCookie();
  const data = await getReturnPolicies(token);

  return (
    <SellerDashboardLayout title="Policy settings" hideTitleOnMobile>
      <SellerPolicySettings policies={data} />
    </SellerDashboardLayout>
  );
};

export default SellerPoliciesSetting;
