import React from 'react';
import { ComponentStory, ComponentMeta } from '@storybook/react';
import ProductCard from './ProductCard';

export default {
  component: ProductCard,
  args: {
    title: 'ProductCard',
  },
} as ComponentMeta<typeof ProductCard>;

const Template: ComponentStory<typeof ProductCard> = () => (
  <ProductCard
    isCart={false}
    isWish={false}
    isFreeShipping={false}
    currency="USD"
    exchangeRate={1}
    product={{
      id: 5,
      brand: null,
      name: 'Steelseries / React Esports Performance Mouse',
      slug: 'Steelseries / React Esports Performance Mouse',
      description: '',
      currency: 'USD',
      price: 169.0,
      store: {
        id: 5,
        name: 'Ahsan',
        slug: 'Ahsan',
        verified: true,
      },
      discount: 0,
      rating: 4,
      totalReviews: 123,
      images: [],
      published: true,
      tags: [],
      deletedAt: null,
      createdAt: 0,
      variants: [
        {
          id: 1,
          stock: 10,
          sku: '123',
          price: 170,
          barCode: '',
          title: 'title',
          values: [],
          productId: 5,
          position: 1,
        },
      ],
    }}
  />
);

export const Primary = Template.bind({});
Primary.args = {
  /* the args you need here will depend on your component */
};
