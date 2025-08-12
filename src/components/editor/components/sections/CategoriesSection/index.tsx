import { UserComponent } from '@/components/editor/types';
import React, { useMemo } from 'react';
import CategoriesSectionSettings from './CategoriesSection.settings';
import useCategories from '@/hooks/queries/useCategories';
import SectionContainer, {
  SectionContainerProps,
  sectionContainerDefaultProps,
} from '../SectionContainer';
import { CategoriesCarousel } from '@/components/carousel/CategoriesCarousel';

export interface CategoriesSectionProps
  extends Omit<SectionContainerProps, 'children'> {
  ids: number[];
  priority?: boolean;
}

const CategoriesSection: UserComponent<CategoriesSectionProps> = ({
  ids,
  ...props
}) => {
  const { categories } = useCategories({
    withImages: true,
  });

  const categoriesToShow = useMemo(() => {
    return categories?.filter((category) => ids.includes(category.id)) ?? [];
  }, [categories, ids]);

  return (
    <SectionContainer {...props}>
      {!categoriesToShow.length && <div>No categories selected</div>}
      {!!categoriesToShow.length && (
        <CategoriesCarousel categories={categoriesToShow} loading={false} />
      )}
    </SectionContainer>
  );
};

CategoriesSection.craft = {
  props: {
    ...sectionContainerDefaultProps,
  },
  related: {
    settings: CategoriesSectionSettings,
  },
  custom: {
    displayName: 'Categories Section',
  },
};

export default CategoriesSection;
