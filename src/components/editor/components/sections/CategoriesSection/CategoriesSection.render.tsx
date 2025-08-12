import { CategoriesSectionProps } from '.';
import { Suspense } from 'react';
import { SectionContainerRender } from '../SectionContainer/SectionContainer.render';
import { getCategories } from '@/services/API/categories';
import { CategoriesCarousel } from '@/components/carousel/CategoriesCarousel';

const Content = async ({
  ids,
  priority,
}: Pick<CategoriesSectionProps, 'ids' | 'priority'>) => {
  const categories = await getCategories({ withImages: true });

  const categoriesToShow =
    categories?.categories?.filter((category) => ids.includes(category.id)) ??
    [];

  return (
    <CategoriesCarousel
      categories={categoriesToShow}
      loading={false}
      priority={priority}
    />
  );
};

export const CategoriesSectionRender = ({
  ids,
  priority = false,
  ...props
}: CategoriesSectionProps) => {
  return (
    <SectionContainerRender {...props}>
      <Suspense
        fallback={
          <CategoriesCarousel
            loading
            categories={[]}
            loadingCount={ids.length}
          />
        }
      >
        <Content ids={ids} priority={priority} />
      </Suspense>
    </SectionContainerRender>
  );
};
