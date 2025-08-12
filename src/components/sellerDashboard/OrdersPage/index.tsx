import { SellerOrder } from '@/types/sellerOrders';
import { BackLinkButton } from '@/ui-kit/buttons';
import { MobileHeading } from '@/ui-kit/typography';
import { GetSellerOrdersStatsResponse } from '@/services/API/orders';
import DashboardStatsCards from '../../dashboard/DashboardStatsCards';
import {
  CheckCircle,
  ShoppingCartSimple,
  XCircle,
} from '@phosphor-icons/react/dist/ssr';
import { OrdersPageTable } from './Table';

interface SellerOrdersProps {
  sellerOrders: SellerOrder[];
  stats: GetSellerOrdersStatsResponse;
}

const OrdersPage = ({ sellerOrders = [], stats }: SellerOrdersProps) => {
  return (
    <div>
      <BackLinkButton />
      <MobileHeading title="Orders" />

      <div className="space-y-5 md:space-y-7">
        <DashboardStatsCards
          cards={[
            {
              title: 'Orders',
              value: stats.allOrders,
              icon: <ShoppingCartSimple size={18} />,
            },
            {
              title: 'Paid Orders',
              value: stats.paidOrders,
              icon: <CheckCircle size={18} />,
            },
            {
              title: 'Unpaid Orders',
              value: stats.unpaidOrders,
              icon: <XCircle size={18} />,
            },
          ]}
        />
        <OrdersPageTable sellerOrders={sellerOrders} />
      </div>
    </div>
  );
};

export default OrdersPage;
