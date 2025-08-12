'use client';
import { DashboardLayout } from '@/layouts/DashboardLayout';
import { UserMessages } from '@/components/userMessages/UserMessages';
import { USER_ROLES } from '@/constants/auth';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { ProfileData } from '@/types/user';

const MessagesPage = ({ profile }: { profile: ProfileData }) => {
  const role = profile.role;
  const title = 'Messages';

  const renderDashboard = () => {
    switch (role) {
      case USER_ROLES.USER:
        return (
          <DashboardLayout
            profile={profile}
            title={title}
            containerProps={{
              disableMobilePadding: true,
            }}
          >
            <UserMessages profile={profile} />
          </DashboardLayout>
        );
      case USER_ROLES.SELLER:
        return (
          <SellerDashboardLayout
            title={title}
            hideTitleOnMobile
            containerProps={{
              disableMobilePadding: true,
            }}
          >
            <UserMessages profile={profile} />
          </SellerDashboardLayout>
        );
      default:
        return null;
    }
  };

  return renderDashboard();
};

export default MessagesPage;
