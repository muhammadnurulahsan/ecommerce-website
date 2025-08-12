'use client';
import { useCurrencyConverter } from '@/hooks/stores/useCurrencyConverterStore';
import { useActualCurrency } from '@/hooks/stores/useUserPreferencesStore';
import { GetProductReviewsResponse } from '@/services/API/products';
import { Product } from '@/types/products';
import { calculatePrice } from '@/utils/currency';
import { ProductJsonLd as NextSeoProductJsonLd } from 'next-seo';

const ProductJsonLd = ({
  product,
  reviews,
}: {
  product: Product;
  reviews: GetProductReviewsResponse | null;
}) => {
  const actualCurrency = useActualCurrency();
  const converter = useCurrencyConverter();

  return (
    <NextSeoProductJsonLd
      useAppDir
      productName={product.name}
      images={product.images.map((i) => i.url)}
      description={product.description}
      {...(product.rating && {
        aggregateRating: {
          ratingValue: product.rating,
          reviewCount: product.totalReviews,
        },
      })}
      reviews={
        reviews?.results.map((r) => ({
          author: [r.author.firstName, r.author.lastName].join(' '),
          datePublished: r.createdAt,
          reviewBody: r.comment,
          reviewRating: {
            ratingValue: r.rating,
          },
        })) ?? []
      }
      offers={
        product.variants?.map((v) => ({
          availability: v.stock > 0 ? 'InStock' : 'OutOfStock',
          sku: v.sku,
          ...(product?.shipsTo?.length && {
            shippingDetails: product.shipsTo.map((s) => ({
              shippingRate: {
                currency: actualCurrency,
                value: converter(s.price, {
                  from: product.currency,
                  to: actualCurrency,
                }),
              },
              deliveryTime: {
                handlingTime: {
                  minValue: s.minProcessingDays,
                  maxValue: s.maxProcessingDays,
                  unitCode: 'DAY',
                },
                transitTime: {
                  minValue: s.minExpectedDays,
                  maxValue: s.maxExpectedDays,
                  unitCode: 'DAY',
                },
              },
              ...(Boolean(!s.everywhere && s.iso2) && {
                shippingDestination: {
                  addressCountry: s.iso2,
                },
              }),
            })),
          }),
          seller: {
            name: product.store.name,
          },
          price: converter(
            calculatePrice({
              price: v.price,
              discount: product.discount,
            }).total,
            {
              from: product.currency,
              to: actualCurrency,
            },
          ),
          priceCurrency: actualCurrency,
        })) ?? []
      }
    />
  );
};

export default ProductJsonLd;
