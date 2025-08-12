'use client';
import ShippingProfiles from '@/components/sellerDashboard/ShippingProfiles';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { SELLER } from '@/constants/api';
import { ShippingProfile } from '@/types/shippingProfiles';
import { SWRConfig } from 'swr';

const Profiles = ({ profiles }: { profiles: ShippingProfile[] }) => {
  const title = 'Shipping';

  return (
    <SWRConfig
      value={{
        fallback: {
          [SELLER.SHIPPING_PROFILES.LIST]: profiles,
        },
      }}
    >
      <SellerDashboardLayout title={title} mobileTitle={title} mobileBackButton>
        <ShippingProfiles />
      </SellerDashboardLayout>
    </SWRConfig>
  );
};

export default Profiles;
