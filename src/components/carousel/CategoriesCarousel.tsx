import { Category } from '@/types/categories';
import Carousel, { CarouselSlide } from './Carousel';
import CategoryCard from '../categoryCard/CategoryCard';

export const CategoriesCarousel = ({
  categories,
  loading,
  loadingCount = 5,
  priority,
}: {
  categories: Category[];
  loading: boolean;
  loadingCount?: number;
  priority?: boolean;
}) => {
  const slideClassName =
    'pb-3 pt-2 flex-[0_0_45%] sm:flex-[0_0_30%] lg:flex-[0_0_25%] xl:flex-[0_0_20%]';
  return (
    <Carousel
      hideArrows
      draggableOnDesktop
      hideDots
      slotProps={{
        container: {
          className: '-mx-4 px-4 -mt-2 -mb-3 md:overflow-visible',
        },
      }}
    >
      {loading &&
        new Array(loadingCount).fill(undefined).map((_, index) => (
          <CarouselSlide key={index} className={slideClassName}>
            <CategoryCard.Skeleton />
          </CarouselSlide>
        ))}
      {!loading &&
        categories.map((c) => {
          return (
            <CarouselSlide key={c.id} className={slideClassName}>
              <CategoryCard
                catalog={!c.parentId}
                category={c}
                // size="medium"
                // bold
                priority={priority}
              />
            </CarouselSlide>
          );
        })}
    </Carousel>
  );
};
