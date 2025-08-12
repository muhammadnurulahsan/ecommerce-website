import SectionContainer, {
  SectionContainerProps,
  sectionContainerDefaultProps,
} from '../SectionContainer';
import { UserComponent } from '@/components/editor/types';
import { useBrands } from '@/hooks/queries/useBrands';
import BrandsSectionSettings from './BrandsSection.settings';
import Carousel, { CarouselSlide } from '@/components/carousel/Carousel';
import BrandCard, { BrandCardSkeleton } from '@/components/brandCard/BrandCard';
import routes from '@/constants/routes';
import { GetBrandsParams } from '@/services/API/brands';
import { useMemo } from 'react';
import { isQueryParamsEmpty } from '@/utils/is-query-empty';
import { ConditionalWrapper } from '@/ui-kit/containers';

export interface BrandsSectionProps
  extends Omit<SectionContainerProps, 'children'> {
  ids: number[] | undefined;
  queryParams?: GetBrandsParams;
}
const BrandsSection: UserComponent<BrandsSectionProps> = ({
  ids,
  queryParams,
  ...props
}) => {
  const hasQueryParams = useMemo(() => {
    return !isQueryParamsEmpty(queryParams);
  }, [queryParams]);
  const { isLoading, brands: data } = useBrands(
    {
      ...queryParams,
      ids,
    },
    {
      active: !!ids?.length || !!hasQueryParams,
    },
  );
  const viewAll = useMemo(() => {
    if (isLoading) return '#';

    return routes.SEARCH.INDEX({
      brand: data?.results?.map((brand) => brand.name).join(','),
    });
  }, [data?.results, isLoading]);

  return (
    <SectionContainer {...props} viewAll={viewAll}>
      <ConditionalWrapper
        condition={
          Boolean(!ids?.length && !hasQueryParams) ||
          Boolean(ids?.length && hasQueryParams)
        }
        wrapper={(children) => (
          <div className="relative">
            <div className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center bg-error-main p-4 text-center text-lg font-semibold text-white">
              {Boolean(!ids?.length && !hasQueryParams) &&
                'Select or search for brands to show'}
              {Boolean(ids?.length && hasQueryParams) &&
                'Please select either brands or search for brands, not both'}
            </div>
            {children}
          </div>
        )}
      >
        <Carousel>
          {isLoading &&
            new Array(5).fill(undefined).map((_, index) => (
              <CarouselSlide key={index}>
                <BrandCardSkeleton />
              </CarouselSlide>
            ))}
          {!isLoading &&
            data?.results?.map((brand) => (
              <CarouselSlide key={brand.id}>
                <BrandCard brand={brand} />
              </CarouselSlide>
            ))}
        </Carousel>
      </ConditionalWrapper>
    </SectionContainer>
  );
};

BrandsSection.craft = {
  props: {
    ...sectionContainerDefaultProps,
  },
  custom: {
    displayName: 'Brands Section',
  },
  related: {
    settings: BrandsSectionSettings,
  },
};

export default BrandsSection;
