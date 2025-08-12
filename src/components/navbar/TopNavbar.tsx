import { Suspense, memo, useState } from 'react';
import { Button } from '@/ui-kit/buttons';
import { ChatCircle, RocketLaunch } from '@phosphor-icons/react/dist/ssr';
import NewCurrencySelector from '@/components/currencySelector/CurrencySelector';
import useProfile from '@/hooks/queries/useProfile';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import dynamic from 'next/dynamic';
import { Link } from '@/ui-kit/typography';
import NextLink from 'next/link';
import routes from '@/constants/routes';

const SupportRequestModal = dynamic(
  () => import('@/components/modals/SupportRequestModal'),
);

const SupportRequestHandler = () => {
  const [isSupportModal, setIsSupportModal] = useState(false);
  const { profile } = useProfile();

  return (
    <>
      <Button
        className="min-h-0 p-0 text-sm font-normal text-text-primary"
        onClick={() => {
          if (!profile) {
            useAuthModalStore.getState().open('login');
            return;
          }
          setIsSupportModal(true);
        }}
        startIcon={<ChatCircle size={18} />}
      >
        Help
      </Button>
      {profile && (
        <SupportRequestModal
          open={isSupportModal}
          onClose={() => setIsSupportModal(false)}
        />
      )}
    </>
  );
};

const TopNavbar = () => {
  return (
    <div className="flex items-center  justify-between">
      <NextLink passHref legacyBehavior href={routes.SELL.INDEX}>
        <Link
          className="flex items-center gap-2 text-sm/none font-medium text-text-primary"
          underline="none"
        >
          <RocketLaunch size={18} />
          <span>Start Selling</span>
        </Link>
      </NextLink>
      <div className="flex gap-8">
        <Suspense>
          <SupportRequestHandler />
        </Suspense>
        <NewCurrencySelector variant="desktop" />
      </div>
    </div>
  );
};

export default memo(TopNavbar);
