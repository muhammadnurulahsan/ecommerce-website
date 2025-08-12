'use client';
import CustomersPage from '@/components/sellerDashboard/CustomersPage';
import { SellerDashboardLayout } from '@/layouts/SellerDashboardLayout';
import { GetCustomersStatsResponse } from '@/services/API/allCustomers';
import { AllCustomers } from '@/types/allCustomers';

interface CustomersOrdersProps {
  customers: AllCustomers[];
  stats: GetCustomersStatsResponse;
}

const customers = ({ customers, stats }: CustomersOrdersProps) => {
  return (
    <SellerDashboardLayout title="Customers">
      <CustomersPage customers={customers} stats={stats} />
    </SellerDashboardLayout>
  );
};

export default customers;
