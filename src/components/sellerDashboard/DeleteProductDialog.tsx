import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { Typography } from '@/ui-kit/typography';

interface DeleteProductDialogProps {
  isLoading: boolean;
  open: boolean;
  onClose: () => void;
  confirmDelete: () => void;
  productIds: number[];
}

const DeleteProductDialog = ({
  isLoading,
  open,
  onClose,
  productIds,
  confirmDelete,
}: DeleteProductDialogProps) => {
  return (
    <ModalContainer open={open} onClose={onClose}>
      <ModalCardContainer
        title={
          productIds.length > 1
            ? `Are you sure you want to delete these ${productIds.length} products?`
            : 'Are you sure you want to delete this product?'
        }
        titleSx={{
          fontSize: '18px',
          textAlign: 'left',
        }}
        minHeight="auto"
      >
        <div className="h-full space-y-6 pt-6">
          <Typography>
            {productIds.length > 1
              ? 'You can’t undo this action. This will permanently delete these products from your store.'
              : 'You can’t undo this action. This will permanently delete this product from your store.'}
          </Typography>
          <div className="flex flex-1 flex-col justify-end gap-x-4 gap-y-2 sm:flex-row">
            <ContainedButton
              fullWidth
              color="error"
              onClick={confirmDelete}
              loading={isLoading}
            >
              Confirm
            </ContainedButton>
            <OutlinedButton onClick={onClose} fullWidth>
              Cancel
            </OutlinedButton>
          </div>
        </div>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default DeleteProductDialog;
