'use client';
import { ReviewsPanel } from '@/components/reviews/ReviewsPanel';
import { Product } from '@/types/products';
import { TabContext, TabList, TabPanel } from '@mui/lab';
import { Tab } from '@mui/material';
import { useState } from 'react';

const ProductInfoTabs = ({ product }: { product: Product }) => {
  const [tab, setTab] = useState('0');
  const handleChangeTab = (_event: React.SyntheticEvent, newValue: string) => {
    setTab(newValue);
  };

  return (
    <div className="border-b-0">
      <TabContext value={tab}>
        <TabList onChange={handleChangeTab}>
          <Tab
            label={
              <span id="reviews">
                {`Reviews (${product.totalReviews ?? 0})`}
              </span>
            }
            value="0"
            sx={{
              fontSize: { xs: '16px', sm: '24px' },
              lineHeight: { xs: '25.6px', md: '32px' },
            }}
          />
        </TabList>

        <TabPanel value="0" sx={{ p: 0 }}>
          <ReviewsPanel product={product} />
        </TabPanel>
      </TabContext>
    </div>
  );
};

export default ProductInfoTabs;
