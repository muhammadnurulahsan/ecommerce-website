import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { SellerProduct } from '@/types/products';
import CatalogAllProduct from '@/components/sellerDashboard/CatalogAllProduct';
import { GetSellerProductsStatsResponse } from '@/services/API/seller/products';

const Catalog = ({
  sellerProducts,
  stats,
}: {
  sellerProducts: SellerProduct[];
  stats: GetSellerProductsStatsResponse;
}) => {
  const title = 'Products';

  return (
    <SellerDashboardLayout title={title} mobileBackButton>
      <CatalogAllProduct sellerProducts={sellerProducts} stats={stats} />
    </SellerDashboardLayout>
  );
};

export default Catalog;
