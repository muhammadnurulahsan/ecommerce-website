'use client';
import useCart from '@/hooks/queries/customer/useCart';
import useWishlist from '@/hooks/queries/customer/useWishlist';
import { Product } from '@/types/products';
import { useMemo } from 'react';
import ProductCard from '../productCard/ProductCard';
import { useUserPreferencesStore } from '@/hooks/stores/useUserPreferencesStore';
import { isProductFreeShipping } from '@/utils/products';
import { createCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { useExchangeRates } from '@/hooks/queries/useExchangeRates';
import Carousel, { CarouselSlide } from './Carousel';
import { Skeleton } from '@/ui-kit/skeleton';
import { getProductHasAnyVariantInCart } from '@/utils/cart';

interface Props {
  products: Product[];
  loading?: boolean;
}

export const ProductGridCarousel = ({ products, loading = false }: Props) => {
  const { cart } = useCart();
  const { wishlist } = useWishlist();
  const shippingCountry = useUserPreferencesStore(
    (state) => state.shippingCountry,
  );
  const { rates, actualCurrency: currency } = useExchangeRates();
  const converter = useMemo(
    () => createCurrencyConverter(rates || {}),
    [rates],
  );

  return (
    <Carousel
      slotProps={{
        container: {
          className: '-mx-4 px-4 -mt-2 -mb-3',
        },
      }}
    >
      {loading &&
        new Array(5).fill(undefined).map((_, index) => (
          <CarouselSlide key={index} className="pb-3 pt-2">
            <Skeleton variant="rounded" height={400} />
          </CarouselSlide>
        ))}
      {!loading &&
        products.map((item) => {
          const isWish = Boolean(wishlist[item.id]);
          const isCart = getProductHasAnyVariantInCart(cart, item.id);
          const rate = converter(1, { from: item.currency, to: currency });

          return (
            <CarouselSlide key={item.id} className="pb-3 pt-2">
              <ProductCard
                product={item}
                isCart={isCart}
                isWish={isWish}
                isFreeShipping={isProductFreeShipping(shippingCountry, item)}
                currency={currency ?? 'USD'}
                exchangeRate={rate}
              />
            </CarouselSlide>
          );
        })}
    </Carousel>
  );
};
