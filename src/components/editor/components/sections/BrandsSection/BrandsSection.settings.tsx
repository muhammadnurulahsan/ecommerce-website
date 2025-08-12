import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import { Accordion } from '@/ui-kit/accordions';
import React, { useEffect, useState } from 'react';
import { BrandsSectionProps } from '.';
import {
  ToolbarSelectInput,
  ToolbarTextInput,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import { useNode } from '@craftjs/core';
import { useBrands } from '@/hooks/queries/useBrands';
import { useForm } from 'react-hook-form';
import { Brand } from '@/types/brand';
import { ControlledAutocomplete } from '@/components/hookForm/ControlledAutocomplete';
import { useDebounce } from '@/hooks/useDebounce';
import { Typography } from '@/ui-kit/typography';
import { IconButton } from '@mui/material';
import { X } from '@phosphor-icons/react/dist/ssr';
import { RequiredDeep } from 'type-fest';
import { Paths } from '@/types/utils';
import { Tooltip } from '@/ui-kit/tooltips';

const propKeys = {
  text: 'text' satisfies keyof BrandsSectionProps,
};

const queryPropKeys = {
  sort_by: 'queryParams.sort_by' satisfies Paths<
    RequiredDeep<BrandsSectionProps>
  >,
};

const autocompleteInputProps = {
  slotProps: {
    root: {
      className: 'min-h-0 h-8 !pr-1',
    },
  },
};

const sortByOptions: {
  label: string;
  value: Required<BrandsSectionProps>['queryParams']['sort_by'] | '';
}[] = [
  {
    label: 'Select an option',
    value: '',
  },
  {
    label: 'Best Seller',
    value: 'best_seller',
  },
];

const SelectedBrands = () => {
  const {
    ids,
    actions: { setProp },
  } = useNode((node) => {
    const props = node.data.props as BrandsSectionProps;
    return {
      ids: props.ids,
    };
  });
  const { isFetching: isLoading, brands: selectedBrandsData } = useBrands(
    { ids },
    {
      active: !!ids?.length,
    },
  );
  const { control, watch, setValue } = useForm<{ brands: Brand[] }>({
    values: {
      brands: selectedBrandsData?.results ?? [],
    },
  });

  const [brandsQuery, setBrandsQuery] = useState('');
  const debouncedBrandsQuery = useDebounce(brandsQuery, 500);

  const { brands: searchedBrands } = useBrands(
    {
      limit: 100,
      name: debouncedBrandsQuery,
    },
    {
      active: !!debouncedBrandsQuery,
    },
  );
  const formSelectedBrands = watch('brands');

  useEffect(() => {
    // we have to check for the loading
    // if no, it will cause an empty array to be set as the prop value

    if (isLoading) return;

    setProp((props: BrandsSectionProps) => {
      props.ids = formSelectedBrands.map((p) => p.id);
    });
  }, [formSelectedBrands, isLoading, setProp, ids]);

  return (
    <ToolbarSectionItem fullWidth>
      <ControlledAutocomplete
        label="Select Brands"
        placeholder="Search and select brands"
        inputValue={brandsQuery}
        noOptionsText={
          !brandsQuery.length
            ? 'Start typing to search for brands'
            : 'No brands found'
        }
        helperText="You can select up to 10 brands"
        loading={isLoading}
        multiple
        renderTags={() => null}
        getOptionLabel={(option) =>
          typeof option === 'string' ? option : option.name
        }
        onInputChange={(_, value) => setBrandsQuery(value)}
        InputProps={autocompleteInputProps}
        isOptionEqualToValue={(option, value: Brand | number) =>
          typeof value === 'number'
            ? option.id === value
            : option.id === value.id
        }
        filterOptions={(x) => x}
        renderOption={(props, option) => (
          <li {...props} key={option.id}>
            {option.name}
          </li>
        )}
        options={searchedBrands?.results ?? []}
        name="brands"
        control={control}
      />
      {Boolean(formSelectedBrands.length) && (
        <>
          <Typography className="mt-4 font-semibold">
            Added brands ({formSelectedBrands.length})
          </Typography>
          <ul className="m-0 mt-2 max-h-[300px] list-none space-y-2 overflow-x-hidden overflow-y-scroll p-0">
            {formSelectedBrands.map((b) => (
              <li key={b.id} className="flex w-full items-center py-2">
                <Typography className="text-sm leading-none">
                  {b.name}
                </Typography>
                <Tooltip title="Remove" placement="left">
                  <IconButton
                    size="small"
                    className="ml-auto"
                    onClick={() =>
                      setValue(
                        'brands',
                        formSelectedBrands?.filter(
                          (brand) => brand.id !== b.id,
                        ) ?? [],
                      )
                    }
                  >
                    <X size={14} />
                  </IconButton>
                </Tooltip>
              </li>
            ))}
          </ul>
        </>
      )}
    </ToolbarSectionItem>
  );
};

const BrandsSectionSettings = () => {
  return (
    <Accordion type="multiple">
      <ToolbarSection
        title="Settings"
        value="brand-section-settings"
        props={null}
        getSummary={() => null}
      >
        <ToolbarSectionItem fullWidth>
          <ToolbarTextInput
            label="Title"
            propKey={propKeys.text}
            placeholder="Title"
          />
        </ToolbarSectionItem>
      </ToolbarSection>

      <ToolbarSection
        title="Selected brands"
        value="brand-section-selected"
        props={null}
        getSummary={() => null}
      >
        <SelectedBrands />
      </ToolbarSection>

      <ToolbarSection
        title="Query brands"
        value="brand-section-query"
        props={null}
        getSummary={() => null}
      >
        <ToolbarSectionItem fullWidth>
          <ToolbarSelectInput
            propKey={queryPropKeys.sort_by}
            label="Sort By"
            options={sortByOptions}
          />
        </ToolbarSectionItem>
      </ToolbarSection>
    </Accordion>
  );
};

export default BrandsSectionSettings;
