'use client';
import { useState } from 'react';
import { BackLinkButton, ContainedButton } from '@/ui-kit/buttons';
import { MobileHeading } from '@/ui-kit/typography';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { Plus } from '@phosphor-icons/react/dist/ssr';
import PolicySettingsModal from '../modals/sellers/PolicySettingsModal';
import { ReturnPolicy } from '@/types/return-policies';
import { useRouter } from 'next/navigation';
import PoliciesList from './PoliciesList';

const FlexibleBox = styled('div')(({ theme }) => ({
  width: '100%',
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',

  [theme.breakpoints.down('sm')]: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'end',
    gap: '22px',
  },
}));

const PrimaryText = styled(Typography)(({ theme }) => ({
  fontWeight: 400,
  fontSize: '24px',
  color: theme.palette.text.primary,

  [theme.breakpoints.down('sm')]: {
    fontSize: '18px',
  },
}));

const SellerPolicySettings = ({ policies }: { policies: ReturnPolicy[] }) => {
  const [isPolicySettingsModal, setIsPolicySettingsModal] = useState(false);
  const { refresh } = useRouter();

  return (
    <div>
      <BackLinkButton />
      <MobileHeading title="Policy settings" />

      {policies?.length ? (
        <div>
          <FlexibleBox className="mb-7 mt-4 sm:mb-6 sm:mt-8">
            <PrimaryText className="font-bold">
              Your refund and return policies
            </PrimaryText>
            <ContainedButton
              className="h-[40px] w-[146px] sm:h-[40px] sm:w-[146px]"
              endIcon={<Plus size={18} className="text-white" />}
              onClick={() => setIsPolicySettingsModal(true)}
            >
              Create New
            </ContainedButton>
          </FlexibleBox>
          <PoliciesList policies={policies} variant="edit" />
        </div>
      ) : (
        <PoliciesList.NoResults
          onClickAdd={() => setIsPolicySettingsModal(true)}
          iconSize="large"
        />
      )}
      <PolicySettingsModal
        open={isPolicySettingsModal}
        onClose={() => setIsPolicySettingsModal(false)}
        onSuccess={() => refresh()}
      />
    </div>
  );
};

export default SellerPolicySettings;
