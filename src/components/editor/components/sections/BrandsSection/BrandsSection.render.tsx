import { Suspense } from 'react';
import { BrandsSectionProps } from '.';
import { getBrands } from '@/services/API/brands';
import { SectionContainerRender } from '../SectionContainer/SectionContainer.render';
import BrandCard, { BrandCardSkeleton } from '@/components/brandCard/BrandCard';
import Carousel, { CarouselSlide } from '@/components/carousel/Carousel';
import routes from '@/constants/routes';

const Content = async ({ ids, queryParams, ...props }: BrandsSectionProps) => {
  const brands = await getBrands({ ...queryParams, ids });

  return (
    <SectionContainerRender
      {...props}
      viewAll={routes.SEARCH.INDEX({
        brand: brands.results.map((b) => b.name).join(','),
      })}
    >
      <Carousel>
        {brands.results.map((b) => (
          <CarouselSlide key={b.id}>
            <BrandCard brand={b} />
          </CarouselSlide>
        ))}
      </Carousel>
    </SectionContainerRender>
  );
};

export const BrandsSectionRender = ({ ids, ...props }: BrandsSectionProps) => {
  return (
    <Suspense
      fallback={
        <SectionContainerRender {...props} viewAll="#">
          <Carousel>
            {new Array(ids?.length ? ids?.length : 4)
              .fill(undefined)
              .map((_, index) => (
                <CarouselSlide key={index}>
                  <BrandCardSkeleton key={index} />
                </CarouselSlide>
              ))}
          </Carousel>
        </SectionContainerRender>
      }
    >
      <Content ids={ids} {...props} />
    </Suspense>
  );
};
