'use client';
import { CatalogAllProductTable } from './Table';
import { ContainedButton, IconButton, OutlinedButton } from '@/ui-kit/buttons';
import {
  CheckCircle,
  Plus,
  ShoppingCartSimple,
  XCircle,
} from '@phosphor-icons/react/dist/ssr';
import { SellerProduct } from '@/types/products';
import Link from 'next/link';
import routes from '@/constants/routes';
import DashboardStatsCards from '../../dashboard/DashboardStatsCards';
import { GetSellerProductsStatsResponse } from '@/services/API/seller/products';
import { useMemo, useState } from 'react';
import { DataGridRowSelection } from '@/ui-kit/tables';
import RefundPolicyModal from '@/components/modals/RefundPolicyModal';
import { MobileHeading } from '@/ui-kit/typography';
import { DotsThree } from '@phosphor-icons/react';
import useMenu from '@/hooks/useMenu';
import { Menu, MenuItem } from '@/ui-kit/menu';

interface SellerProductsProps {
  sellerProducts: SellerProduct[];
  stats: GetSellerProductsStatsResponse;
}

const CatalogAllProduct = ({
  sellerProducts: products,
  stats,
}: SellerProductsProps) => {
  const [rowSelection, setRowSelection] = useState<DataGridRowSelection>({});
  const [showRefundPolicyModal, setShowRefundPolicyModal] = useState(false);
  const { handleClose, menuAria, open, anchorEl, buttonAria, handleClick } =
    useMenu();

  // Function to open the refund policy modal
  const openRefundPolicyModal = () => {
    setShowRefundPolicyModal(true);
  };

  // Function to close the refund policy modal
  const closeRefundPolicyModal = () => {
    setShowRefundPolicyModal(false);
  };

  const productIds = useMemo(() => {
    return Object.keys(rowSelection).map((id) => parseInt(id, 10)) ?? [];
  }, [rowSelection]);

  const canEditRefundPolicy = productIds.length > 0;

  return (
    <div className="space-y-5 md:space-y-7">
      <RefundPolicyModal
        open={showRefundPolicyModal}
        onClose={closeRefundPolicyModal}
        productIds={productIds}
        // onSelect={applyRefundPolicy}
      />
      <div className="flex flex-col gap-3">
        <MobileHeading
          title="Products"
          className="flex items-center justify-between md:hidden"
          endContent={
            <div className="flex gap-3">
              <Link
                passHref
                legacyBehavior
                href={routes.SELLER_DASHBOARD.PRODUCTS.NEW}
              >
                <ContainedButton endIcon={<Plus size={18} />} size="medium">
                  Create New
                </ContainedButton>
              </Link>
              <IconButton
                className="rounded-sm border border-solid border-grey-main px-3 py-2.5"
                {...buttonAria}
                aria-label="Show Menu"
                onClick={handleClick}
              >
                <DotsThree size={16} weight="bold" />
              </IconButton>

              <Menu
                anchorEl={anchorEl}
                open={open}
                onClose={handleClose}
                {...menuAria}
              >
                <MenuItem
                  disabled={!canEditRefundPolicy}
                  onClick={() => {
                    openRefundPolicyModal();
                    handleClose();
                  }}
                >
                  Edit Refund Policy
                </MenuItem>
              </Menu>
            </div>
          }
        />
        <div className="grid grid-cols-2 gap-4 md:flex md:justify-end">
          <OutlinedButton
            color="inherit"
            className="hidden whitespace-nowrap border-text-secondary md:flex"
            disabled={!canEditRefundPolicy}
            onClick={openRefundPolicyModal}
          >
            Edit Refund Policy
          </OutlinedButton>
          <Link
            passHref
            legacyBehavior
            href={routes.SELLER_DASHBOARD.PRODUCTS.NEW}
          >
            <ContainedButton
              endIcon={<Plus size={18} />}
              size="medium"
              className="hidden md:flex"
            >
              Create New
            </ContainedButton>
          </Link>
        </div>
      </div>

      <DashboardStatsCards
        cards={[
          {
            title: 'Products',
            value: stats.allProducts,
            icon: <ShoppingCartSimple size={18} />,
          },
          {
            title: 'Published Products',
            value: stats.publishedProducts,
            icon: <CheckCircle size={18} />,
          },
          {
            title: 'Unpublished Products',
            value: stats.unpublishedProducts,
            icon: <XCircle size={18} />,
          },
        ]}
      />

      <CatalogAllProductTable
        products={products}
        rowSelection={rowSelection}
        onRowSelectionChange={setRowSelection}
        openRefundPolicyModal={openRefundPolicyModal}
      />
    </div>
  );
};

export default CatalogAllProduct;
