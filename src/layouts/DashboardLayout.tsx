'use client';
import { ProfileData } from '@/types/user';
import { CustomContainer, CustomContainerProps } from '@/ui-kit/containers';
import { UserSideNavigation } from '@/components/dashboard/UserSideNavigation';
import { Typography } from '@/ui-kit/typography';

interface Props {
  children: React.ReactNode;
  profile: ProfileData;
  title: string;
  containerProps?: CustomContainerProps;
}

export const DashboardLayout = ({
  children,
  profile,
  title,
  containerProps,
}: Props) => {
  return (
    <CustomContainer
      disableMobilePadding
      className={`flex flex-col md:mt-7 ${containerProps?.className || ''}`}
      {...containerProps}
    >
      <Typography
        className="hidden text-5xl font-semibold md:block"
        component="h2"
      >
        {title}
      </Typography>
      <div className="flex flex-col md:flex-row">
        <div className="md:flex-1">
          <UserSideNavigation profile={profile} />
        </div>
        <CustomContainer
          className="mt-0 w-full md:mt-10 md:flex-[3]"
          disableMediumPadding
          disableLargePadding
        >
          {children}
        </CustomContainer>
      </div>
    </CustomContainer>
  );
};
