import NextLink from 'next/link';
import routes from '@/constants/routes';
import { ProfileData } from '@/types/user';
import CustomerAvatar from './CustomerAvatar';
import { Typography, Link } from '@/ui-kit/typography';

interface Props {
  profile: ProfileData;
}

export const DesktopHeader = ({ profile }: Props) => {
  return (
    <div className="hidden md:block">
      <CustomerAvatar profile={profile} />
      <Typography className="mt-4 text-2xl font-semibold" component="h3">
        {`${profile.firstName} ${profile.lastName}`}
      </Typography>

      <NextLink href={routes.DASHBOARD.EDIT_PROFILE} passHref legacyBehavior>
        <Link
          component={NextLink}
          className="mt-4 block text-base font-semibold"
          underline="none"
        >
          Edit profile
        </Link>
      </NextLink>
    </div>
  );
};
