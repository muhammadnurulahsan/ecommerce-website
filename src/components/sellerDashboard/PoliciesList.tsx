import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import {
  deleteReturnPolicy,
  updateReturnPolicy,
} from '@/services/API/seller/return-policies';
import { ReturnPolicy } from '@/types/return-policies';
import {
  XCircle,
  CalendarCheck,
  PencilLine,
  Trash,
  FileMagnifyingGlass,
  Plus,
} from '@phosphor-icons/react/dist/ssr';
import { useRouter } from 'next/navigation';
import { ComponentPropsWithoutRef, useState } from 'react';
import { ContainedButton, IconButton } from '@/ui-kit/buttons';
import dynamic from 'next/dynamic';
import { handleRequestError } from '@/lib/request-error';
import { Tooltip } from '@/ui-kit/tooltips';
import { Typography } from '@/ui-kit/typography';
import { RadioInput } from '@/ui-kit/inputs';

const PolicySettingsModal = dynamic(
  () => import('../modals/sellers/PolicySettingsModal'),
);

const PolicyIcon = ({
  acceptReturns,
  mobile,
}: {
  acceptReturns: boolean;
  mobile: boolean;
}) => {
  return (
    <div
      className={`flex h-10 w-10 items-center justify-center rounded-full bg-grey-light text-primary-main sm:h-12 sm:w-12 ${
        mobile ? 'sm:hidden' : 'hidden sm:flex'
      }`}
    >
      {acceptReturns ? (
        <>
          <CalendarCheck size={18} className="sm:hidden" />
          <CalendarCheck size={24} className="hidden sm:block" />
        </>
      ) : (
        <>
          <XCircle size={18} className="sm:hidden" />
          <XCircle size={24} className="hidden sm:block" />
        </>
      )}
    </div>
  );
};

const Title = ({
  acceptReturns,
  unableAfterDays,
}: {
  acceptReturns: boolean;
  unableAfterDays: number | null;
}) => (
  <Typography className="text-sm/normal font-semibold">
    {acceptReturns ? (
      <>
        Refunds only{' '}
        <Typography
          component="span"
          className="text-primary-main"
          variant="inherit"
        >
          {unableAfterDays} days
        </Typography>
      </>
    ) : (
      'No Refunds'
    )}
  </Typography>
);

const UpdateDeletePolicyButtons = ({
  mobile,
  policy,
}: {
  mobile?: boolean;
  policy: ReturnPolicy;
}) => {
  const [isPolicySettingsModal, setIsPolicySettingsModal] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const { refresh } = useRouter();

  const canDelete = !policy.productsCount;

  const handleDelete = async () => {
    setDeleting(true);

    try {
      const res = await deleteReturnPolicy(policy.id);
      showSuccessSnackbar(res.message);
      refresh();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <PolicySettingsModal
        open={isPolicySettingsModal}
        onClose={() => setIsPolicySettingsModal(false)}
        isEdit
        policy={policy}
        onSuccess={() => refresh()}
      />

      <div
        className={`flex items-center gap-1 text-text-secondary ${
          mobile ? 'sm:hidden' : 'hidden sm:flex'
        }`}
      >
        <Tooltip title={'Edit'} disableInteractive>
          <span>
            <IconButton
              onClick={() => setIsPolicySettingsModal(true)}
              disabled={deleting}
            >
              <PencilLine size={mobile ? 18 : 24} />
            </IconButton>
          </span>
        </Tooltip>

        <Tooltip
          title={
            canDelete
              ? 'Delete'
              : 'You cannot delete a policy that is in use by active listings'
          }
          disableInteractive
        >
          <span>
            <IconButton
              onClick={handleDelete}
              disabled={!canDelete || deleting}
            >
              <Trash size={mobile ? 18 : 24} />
            </IconButton>
          </span>
        </Tooltip>
      </div>
    </>
  );
};

const PoliciesList = ({
  policies,
  variant,
  productIds,
  onApplySuccess,
  noShadow,
  noPadding,
  handleSelect,
  selectedPolicy,
  hideListingCount,
  inputRef,
}: {
  policies: ReturnPolicy[];
  noShadow?: boolean;
  noPadding?: boolean;
  hideListingCount?: boolean;
} & (
  | {
      variant: 'edit';
      productIds?: undefined;
      onApplySuccess?: undefined;
      handleSelect?: undefined;
      selectedPolicy?: undefined;
      inputRef?: undefined;
    }
  | {
      variant: 'apply';
      productIds: number[];
      onApplySuccess: () => void;
      handleSelect?: undefined;
      selectedPolicy?: undefined;
      inputRef?: undefined;
    }
  | {
      variant: 'select';
      productIds?: undefined;
      onApplySuccess?: undefined;
      handleSelect: (id: number) => void;
      selectedPolicy: number | null;
      inputRef?: ComponentPropsWithoutRef<typeof RadioInput>['inputRef'];
    }
  | {
      variant: null;
      productIds?: undefined;
      onApplySuccess?: undefined;
      handleSelect?: undefined;
      selectedPolicy?: undefined;
      inputRef?: undefined;
    }
)) => {
  const [applying, setApplying] = useState(false);

  const handleApply = async (id: number) => {
    if (!variant || variant !== 'apply') return;
    setApplying(true);
    try {
      const res = await updateReturnPolicy(id, {
        productIds,
      });
      showSuccessSnackbar(res.message);
      onApplySuccess();
    } catch (error) {
      handleRequestError(error);
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="flex flex-col gap-3">
      {policies.map((policy) => {
        const acceptReturns = !!policy.acceptReturns;
        const disabledApply =
          !productIds?.length ||
          Boolean(
            policy.productsCount &&
              productIds.length <= policy.productsCount &&
              productIds.every(
                (id) => policy.productIds?.some((p) => p === id),
              ),
          );

        const appliedTitle = disabledApply
          ? 'This policy is already applied to all selected listings'
          : `This policy will be applied to ${
              productIds?.length || 0
            } selected listing${productIds?.length === 1 ? '' : 's'}`;

        const isSelected = selectedPolicy === policy.id;

        return (
          <div
            key={policy.id}
            className={` flex items-center justify-between gap-3 rounded-[10px] ${
              noShadow ? '' : 'shadow-card'
            } ${noPadding ? '' : 'p-3'}`}
          >
            <div className="flex w-full gap-3">
              {variant !== 'select' && (
                <PolicyIcon acceptReturns={acceptReturns} mobile={false} />
              )}
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    {variant !== 'select' && (
                      <PolicyIcon acceptReturns={acceptReturns} mobile />
                    )}
                    <div className="flex items-center gap-2">
                      {variant === 'select' && (
                        <RadioInput
                          checked={isSelected}
                          onChange={() => handleSelect(policy.id)}
                          inputRef={inputRef}
                          label={
                            <Title
                              acceptReturns={acceptReturns}
                              unableAfterDays={policy.unableAfterDays}
                            />
                          }
                        />
                      )}
                      {variant !== 'select' && (
                        <Title
                          acceptReturns={acceptReturns}
                          unableAfterDays={policy.unableAfterDays}
                        />
                      )}
                    </div>
                  </div>

                  {variant === 'edit' && (
                    <UpdateDeletePolicyButtons mobile policy={policy} />
                  )}
                </div>
                <Typography className="mt-1 text-xs/normal">
                  {acceptReturns
                    ? "Buyer is responsible for return shipping costs and any loss in value if an item isn't returned in original condition"
                    : 'Buyer can contact seller about any issues with an order'}
                </Typography>

                {Boolean(
                  policy.productsCount !== undefined && !hideListingCount,
                ) && (
                  <Typography className="mt-2 text-xs/none font-semibold text-text-secondary">
                    {policy.productsCount || 0} active listings use this policy
                  </Typography>
                )}

                {variant === 'apply' && (
                  <Tooltip title={appliedTitle}>
                    <span>
                      <ContainedButton
                        className="mt-4 w-full md:hidden"
                        onClick={() => handleApply(policy.id)}
                        loading={applying}
                        disabled={disabledApply}
                      >
                        Apply
                      </ContainedButton>
                    </span>
                  </Tooltip>
                )}
              </div>
            </div>
            {variant === 'edit' && (
              <UpdateDeletePolicyButtons policy={policy} />
            )}

            {variant === 'apply' && (
              <Tooltip title={appliedTitle}>
                <span>
                  <ContainedButton
                    className="ml-4 hidden md:flex"
                    onClick={() => handleApply(policy.id)}
                    loading={applying}
                    disabled={disabledApply}
                  >
                    Apply
                  </ContainedButton>
                </span>
              </Tooltip>
            )}
          </div>
        );
      })}
    </div>
  );
};

PoliciesList.NoResults = function NoResults({
  onClickAdd,
  iconSize = 'normal',
}: {
  onClickAdd: () => void;
  iconSize: 'normal' | 'large';
}) {
  return (
    <div className="flex flex-col items-center justify-center gap-6">
      <div className="flex flex-col items-center justify-center gap-4">
        <div className="flex items-center rounded-full bg-grey-light p-6 text-primary-main">
          <FileMagnifyingGlass size={iconSize === 'normal' ? 38 : 74} />
        </div>
        <Typography className="text-lg font-semibold">
          You don&apos;t have any refund policies
        </Typography>
      </div>
      <ContainedButton
        endIcon={<Plus size={18} />}
        fullWidth
        className="sm:max-w-[150px]"
        onClick={onClickAdd}
      >
        Create New
      </ContainedButton>
    </div>
  );
};

export default PoliciesList;
