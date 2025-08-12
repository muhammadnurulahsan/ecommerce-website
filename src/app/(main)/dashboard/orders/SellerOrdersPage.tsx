import OrdersPage from '@/components/sellerDashboard/OrdersPage';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { GetSellerOrdersStatsResponse } from '@/services/API/orders';
import { SellerOrder } from '@/types/sellerOrders';

interface SellerOrdersProps {
  sellerOrders: SellerOrder[];
  stats: GetSellerOrdersStatsResponse;
}

const orders = ({ sellerOrders, stats }: SellerOrdersProps) => {
  const title = 'Orders';

  return (
    <SellerDashboardLayout title={title}>
      <OrdersPage sellerOrders={sellerOrders} stats={stats} />
    </SellerDashboardLayout>
  );
};

export default orders;
