import * as yup from 'yup';
import { Typography } from '@mui/material';
import { styled } from '@mui/material/styles';
import { yupResolver } from '@hookform/resolvers/yup';
import { SubmitHandler, useForm } from 'react-hook-form';
// import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import { CheckCircle } from '@phosphor-icons/react/dist/ssr';
import ControlledPolicySettingSelector from '@/components/hookForm/ControlledPolicySettingSelector';
import { ControlledSwitch } from '@/components/hookForm/ControlledSwitch';
import {
  createReturnPolicy,
  updateReturnPolicy,
} from '@/services/API/seller/return-policies';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { ReturnPolicy } from '@/types/return-policies';
import { handleRequestError } from '@/lib/request-error';

const MainFlexibleContainer = styled('div')(() => ({
  display: 'flex',
  flexDirection: 'column',
  gap: '24px',
  marginTop: '24px',
  maxWidth: '400px',
  marginInline: 'auto',
}));

const PrimaryText = styled(Typography)(({ theme }) => ({
  fontWeight: 600,
  fontSize: '16px',
  color: theme.palette.text.primary,

  [theme.breakpoints.down('sm')]: {
    fontSize: '14px',
  },
}));

const TitleText = styled(Typography)(({ theme }) => ({
  fontWeight: 400,
  fontSize: '14px',
  lineHeight: '24px',
  color: theme.palette.text.primary,

  [theme.breakpoints.down('sm')]: {
    fontSize: '14px',
  },
}));

const LightText = styled(Typography)(({ theme }) => ({
  fontWeight: 400,
  fontSize: '12px',
  lineHeight: '22px',
  color: theme.palette.text.primary,

  [theme.breakpoints.down('sm')]: {
    fontSize: '12px',
  },
}));

const FlexibleBox = styled('div')(() => ({
  display: 'flex',
  alignItems: 'center',
}));

type PolicySettingsModalProps = {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
} & (
  | {
      isEdit: true;
      policy: ReturnPolicy;
    }
  | {
      isEdit?: false;
      policy?: undefined;
    }
);

interface PolicySettingsModalForm {
  policySetting: number | null;
  acceptReturns: boolean;
}

const formSchema = yup.object().shape({
  policySetting: yup.string().when('acceptReturns', {
    is: (v: boolean) => v === true,
    then: (s) => s.required('Please select an option'),
    otherwise: (s) => s.nullable(),
  }),
  acceptReturns: yup.boolean().required(),
});

const defaultValues: PolicySettingsModalForm = {
  policySetting: null,
  acceptReturns: true,
};

const PolicySettingsModal = ({
  open,
  onClose,
  onSuccess,
  isEdit,
  policy,
}: PolicySettingsModalProps): JSX.Element => {
  const {
    control,
    handleSubmit,
    reset,
    formState: { isSubmitting },
    watch,
  } = useForm<PolicySettingsModalForm>({
    defaultValues,
    values: {
      ...defaultValues,
      ...(isEdit &&
        policy && {
          acceptReturns: policy.acceptReturns,
          policySetting: policy.unableAfterDays,
        }),
    },
    mode: 'onSubmit',
    resolver: yupResolver(formSchema),
  });

  const onSubmit: SubmitHandler<PolicySettingsModalForm> = async (data) => {
    try {
      if (isEdit) {
        if (!policy) return;

        const response = await updateReturnPolicy(policy.id, {
          acceptReturns: data.acceptReturns,
          unableAfterDays: data.policySetting || undefined,
        });
        showSuccessSnackbar(response.message);
      } else {
        const response = await createReturnPolicy({
          acceptReturns: data.acceptReturns,
          unableAfterDays: data.policySetting || undefined,
        });
        showSuccessSnackbar(response.message);
      }

      reset();
      onClose();
      onSuccess?.();
    } catch (error) {
      handleRequestError(error);
    }
  };

  const handleClose = () => {
    onClose();
  };

  const acceptReturns = watch('acceptReturns');

  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalCardContainer title="Edit Policy">
        <form onSubmit={handleSubmit(onSubmit)}>
          <MainFlexibleContainer>
            <ControlledSwitch
              control={control}
              name="acceptReturns"
              label={
                <span className="flex w-full flex-col gap-2">
                  <PrimaryText>Refunds</PrimaryText>
                  <LightText>I accept refunds of this item</LightText>
                </span>
              }
              labelPlacement="start"
              LabelProps={{
                slotProps: {
                  typography: {
                    className: 'w-full',
                  },
                },
              }}
            />
            {acceptReturns && (
              <>
                <ControlledPolicySettingSelector
                  id="policySetting"
                  name="policySetting"
                  control={control}
                  label="Buyer's must contact me and ship the item back within"
                  placeholder="Select an option"
                />
              </>
            )}
            <div className="flex flex-col gap-3">
              <FlexibleBox className="gap-2">
                <PrimaryText>Conditions of return</PrimaryText>
              </FlexibleBox>

              <FlexibleBox className="gap-3">
                <CheckCircle size={16} className="text-primary-main" />
                <TitleText>
                  Buyer is responsible for return shipping costs
                </TitleText>
              </FlexibleBox>
              <FlexibleBox className="gap-3">
                <CheckCircle size={16} className="text-primary-main" />
                <TitleText>Buyer is responsible for lost in value</TitleText>
              </FlexibleBox>
            </div>
            <div className="flex items-center justify-between gap-3 md:gap-6">
              <ContainedButton
                size="large"
                className="h-12 w-full"
                type="submit"
                loading={isSubmitting}
              >
                Save
              </ContainedButton>
              <OutlinedButton
                size="large"
                className="h-12 w-full"
                onClick={() => handleClose()}
              >
                Cancel
              </OutlinedButton>
            </div>
          </MainFlexibleContainer>
        </form>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default PolicySettingsModal;
