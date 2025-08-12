import { Typography } from '@mui/material';
import { OutlinedButton } from '@/ui-kit/buttons';
import { ModalContainer, ModalCardContainer } from '@/ui-kit/containers';
import { useReturnPolicies } from '@/hooks/queries/seller/useReturnPolicies';
import PoliciesList from '../sellerDashboard/PoliciesList';
import { useEffect, useState } from 'react';
import { Loader } from '@/ui-kit/adornments';
import routes from '@/constants/routes';
import { useRouter } from 'next/navigation';

interface RefundPolicyModalProps {
  open: boolean;
  onClose: () => void;
  productIds: number[];
}

const RefundPolicyModal: React.FC<RefundPolicyModalProps> = ({
  open,
  onClose,
  productIds,
}) => {
  const [firstOpen, setFirstOpen] = useState(false);
  const {
    returnPolicies: policies = [],
    isLoading,
    mutate,
  } = useReturnPolicies({
    active: firstOpen,
  });
  const { push } = useRouter();

  const handleClose = () => {
    onClose();
  };

  useEffect(() => {
    if (open) setFirstOpen(true);
  }, [open]);

  return (
    <ModalContainer open={open} onClose={handleClose} maxWidth="xl">
      <ModalCardContainer title="Edit Refund Policy">
        <div className="flex flex-col gap-3">
          <Typography
            sx={{
              fontWeight: '600',
              fontSize: '16px',
              lineHeight: '20px',
              mt: '24px',
            }}
          >
            Select a policy
          </Typography>
          {!isLoading && !!policies.length && (
            <>
              <PoliciesList
                variant="apply"
                policies={policies}
                productIds={productIds}
                onApplySuccess={async () => {
                  await mutate();
                  handleClose();
                }}
              />
              <div className="mt-3 flex justify-center">
                <div className="w-[173px]">
                  <OutlinedButton onClick={() => onClose()} className="w-full">
                    Cancel
                  </OutlinedButton>
                </div>
              </div>
            </>
          )}
          {!isLoading && !policies.length && (
            <PoliciesList.NoResults
              onClickAdd={() => push(routes.SELLER_DASHBOARD.POLICY_SETTINGS)}
              iconSize="normal"
            />
          )}
          {isLoading && (
            <div className="my-6 flex items-center justify-center">
              <Loader size={30} />
            </div>
          )}
        </div>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default RefundPolicyModal;
