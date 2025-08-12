import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import { Box, Typography, Stack } from '@mui/material';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { SubmitHandler, useForm } from 'react-hook-form';
import { OrderItem } from '@/types/orders';
import ControlledFormInput from '@/components/hookForm/ControlledFormInput';
import * as yup from 'yup';
import { yupResolver } from '@hookform/resolvers/yup';
import { cancelOrderItem } from '@/services/API/orderItem';
import { showSuccessSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { handleRequestError } from '@/lib/request-error';

interface DeleteProductDialogProps {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
  item: OrderItem;
}

interface FormValues {
  reason: string;
}

const formSchema = yup.object({
  reason: yup.string().required('Please provide a reason'),
});

export const DeleteOrderItemDialog = ({
  open,
  onClose,
  onSuccess,
  item,
}: DeleteProductDialogProps) => {
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      reason: '',
    },

    resolver: yupResolver(formSchema),
  });
  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    try {
      const res = await cancelOrderItem(item.id, {
        reason: data.reason,
      });
      showSuccessSnackbar(res.message);
      onSuccess();
    } catch (error) {
      handleRequestError(error);
    }
  };
  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalCardContainer
        title="Are you sure you want to cancel this order?"
        titleSx={{
          fontSize: '18px',
          textAlign: 'left',
        }}
        minHeight="auto"
      >
        <form onSubmit={handleSubmit(onSubmit)}>
          <Stack spacing={3} sx={{ pt: 3, height: '100%' }}>
            <Stack spacing={2}>
              <Typography>
                You will be refunded the full amount. This action can&apos;t be
                undone
              </Typography>
              <ControlledFormInput
                control={control}
                name="reason"
                placeholder="Reason for cancellation"
                label="Reason for cancellation"
              />
            </Stack>
            <Box
              sx={{
                display: 'flex',
                flexDirection: {
                  xs: 'column',
                  sm: 'row',
                },
                rowGap: 1,
                columnGap: 2,
                mt: 'auto',
                flex: 1,
                justifyContent: 'flex-end',
              }}
            >
              <ContainedButton
                fullWidth
                color="error"
                type="submit"
                loading={isSubmitting}
              >
                Confirm
              </ContainedButton>
              <OutlinedButton onClick={onClose} fullWidth>
                Cancel
              </OutlinedButton>
            </Box>
          </Stack>
        </form>
      </ModalCardContainer>
    </ModalContainer>
  );
};
