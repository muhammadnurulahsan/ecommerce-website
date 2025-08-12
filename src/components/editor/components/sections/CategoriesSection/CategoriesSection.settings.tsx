import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import { useNode } from '@craftjs/core';
import Image from 'next/image';
import { CategoriesSectionProps } from '.';
import useCategories from '@/hooks/queries/useCategories';
import { useForm } from 'react-hook-form';
import { ControlledAutocomplete } from '@/components/hookForm/ControlledAutocomplete';
import { useEffect } from 'react';
import { ToolbarTextInput } from '@/components/editor/ui/toolbar/ToolbarInput';

const propKeys = {
  text: 'text' satisfies keyof CategoriesSectionProps,
};

const CategoriesSectionSettings = () => {
  const {
    categoryIds,
    actions: { setProp },
  } = useNode((node) => {
    return {
      categoryIds: (node.data.props as CategoriesSectionProps).ids,
    };
  });
  const { categories: allCategories, isLoading } = useCategories({
    withImages: true,
  });
  const selectedCategories =
    allCategories?.filter((category) => categoryIds.includes(category.id)) ??
    [];

  const { control, watch } = useForm({
    values: {
      categories: selectedCategories,
    },
  });

  const formSelectedCategories = watch('categories');

  useEffect(() => {
    if (isLoading) return;

    setProp((props: CategoriesSectionProps) => {
      props.ids = formSelectedCategories.map((c) => c.id);
    });
  }, [formSelectedCategories, isLoading, setProp]);

  return (
    <>
      <ToolbarSection
        title="Settings"
        value="categoriesSectionSettings"
        getSummary={() => null}
        props={null}
      >
        <ToolbarSectionItem fullWidth>
          <ToolbarTextInput
            label="Title"
            placeholder="Enter title"
            propKey={propKeys.text}
          />
        </ToolbarSectionItem>

        <ToolbarSectionItem fullWidth>
          <ControlledAutocomplete
            InputProps={{
              slotProps: {
                root: {
                  className: 'min-h-0 h-8 !pr-1',
                },
              },
            }}
            label="Categories"
            options={allCategories || []}
            multiple
            renderTags={() => null}
            name="categories"
            control={control}
            placeholder="Select categories"
            isOptionEqualToValue={(option, value) => option.id === value.id}
            getOptionLabel={(option) =>
              typeof option === 'string' ? option : option.name
            }
            renderOption={(props, option) => (
              <li {...props}>
                <div className="flex gap-2">
                  {option.image?.url && (
                    <Image
                      className="overflow-hidden rounded"
                      src={option.image.url}
                      alt={option.name}
                      height={20}
                      width={20}
                    />
                  )}
                  <div>{option.name}</div>
                </div>
              </li>
            )}
          />
        </ToolbarSectionItem>
      </ToolbarSection>
    </>
  );
};

export default CategoriesSectionSettings;
