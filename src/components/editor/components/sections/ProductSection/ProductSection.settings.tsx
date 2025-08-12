import {
  ToolbarCheckbox,
  ToolbarSelectInput,
  ToolbarTextInput,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import { Accordion } from '@/ui-kit/accordions';
import { ProductSectionProps } from '.';
import { useForm } from 'react-hook-form';
import { ControlledAutocomplete } from '@/components/hookForm/ControlledAutocomplete';
import useProducts from '@/hooks/queries/useProducts';
import { useEffect, useState } from 'react';
import { useDebounce } from '@/hooks/useDebounce';
import { useNode } from '@craftjs/core';
import { Product } from '@/types/products';
import { IconButton, Typography } from '@mui/material';
import Image from 'next/image';
import { Star, X } from '@phosphor-icons/react';
import { Paths } from '@/types/utils';
import { RequiredDeep } from 'type-fest';
// import { useStores } from '@/hooks/queries/useStores';
import useCategories from '@/hooks/queries/useCategories';
import { ControlledAutocompleteCategories } from '@/components/hookForm/ControlledAutocompleteCategories';
import { FreeSoloNode } from 'mui-tree-select';
import { isGetProductsDisabled, isGetSelectedProductsDisabled } from './utils';
import {
  useActualCurrency,
  useActualShippingCountry,
} from '@/hooks/stores/useUserPreferencesStore';
import { set } from '@/utils/specific/set';
import { Tooltip } from '@/ui-kit/tooltips';

const propKeys = {
  variant: 'variant' satisfies keyof ProductSectionProps,
  text: 'text' satisfies keyof ProductSectionProps,
  carouselOnMobile: 'carouselOnMobile' satisfies keyof ProductSectionProps,
  limit: 'limit' satisfies keyof ProductSectionProps,
};

const queryPropKeys = {
  category: 'queryParams.category' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
  store: 'queryParams.store' satisfies Paths<RequiredDeep<ProductSectionProps>>,
  q: 'queryParams.q' satisfies Paths<RequiredDeep<ProductSectionProps>>,
  min_price: 'queryParams.price.gte' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
  max_price: 'queryParams.price.lte' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
  sort_by: 'queryParams.sort_by' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
  free_shipping: 'queryParams.free_shipping' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
  with_discount: 'queryParams.with_discount' satisfies Paths<
    RequiredDeep<ProductSectionProps>
  >,
};

const variantOptions: {
  label: string;
  value: ProductSectionProps['variant'];
}[] = [
  {
    label: 'Carousel',
    value: 'carousel',
  },
  {
    label: 'Grid',
    value: 'grid',
  },
];

const autocompleteInputProps = {
  slotProps: {
    root: {
      className: 'min-h-0 h-8 !pr-1',
    },
  },
};

const sortByOptions: {
  label: string;
  value: Required<ProductSectionProps>['queryParams']['sort_by'] | '';
}[] = [
  {
    label: 'Select an option',
    value: '',
  },
  {
    label: 'Best Seller',
    value: 'best_seller',
  },
  {
    label: 'Price: High to Low',
    value: 'price_desc',
  },

  {
    label: 'Price: Low to High',
    value: 'price_asc',
  },
  {
    label: 'Rating: High to Low',
    value: 'rating_desc',
  },
  {
    label: 'Rating: Low to High',
    value: 'rating_asc',
  },
  {
    label: 'More Reviews',
    value: 'reviews_desc',
  },
  {
    label: 'Fewer Reviews',
    value: 'reviews_asc',
  },
  {
    label: 'Newest',
    value: 'date_desc',
  },
  {
    label: 'Oldest',
    value: 'date_asc',
  },
];

const ProductListItem = ({
  product: p,
  onDelete,
  ...props
}: {
  product: Product;
  onDelete?: () => void;
}) => {
  return (
    <li key={p.id} {...props}>
      <div className="l-0 flex items-center gap-2 p-0">
        {p.images?.[0]?.url && (
          <Image src={p.images?.[0]?.url} alt={p.name} height={25} width={25} />
        )}
        <div>
          <Typography className="max-w-[150px] overflow-hidden text-ellipsis whitespace-nowrap text-xs">
            {p.name}
          </Typography>
          <div className="flex">
            {new Array(5).fill(undefined).map((_, i) => (
              <div key={i}>
                {p.rating && p.rating > i ? (
                  <Star weight="fill" className="text-warning-main" size={12} />
                ) : (
                  <Star className="text-warning-main" size={12} />
                )}
              </div>
            ))}
          </div>
        </div>
        {onDelete && (
          <Tooltip title="Remove" placement="left">
            <IconButton
              size="small"
              className="ml-auto"
              onClick={() => onDelete()}
            >
              <X size={14} />
            </IconButton>
          </Tooltip>
        )}
      </div>
    </li>
  );
};

const SelectedProductsSection = () => {
  const {
    productIds,
    actions: { setProp },
  } = useNode((node) => {
    const props = node.data.props as ProductSectionProps;
    return {
      productIds: props.ids,
    };
  });
  const { products: alreadyAddedProducts, isFetching: isLoadingAddedProducts } =
    useProducts(
      {
        limit: 100,
        withAggs: false,
        ids: productIds,
        shipping_country: undefined,
        currency: undefined,
      },
      {
        isDisabled: isGetSelectedProductsDisabled(productIds),
      },
    );

  const { control, watch, setValue } = useForm<{ products: Product[] }>({
    values: {
      products:
        alreadyAddedProducts?.results.results.map((p) => p._source) ?? [],
    },
  });
  const [productsQuery, setProductsQuery] = useState('');
  const debouncedProductsQuery = useDebounce(productsQuery, 500);

  const { products: allProducts } = useProducts({
    limit: 100,
    withAggs: false,
    q: debouncedProductsQuery || undefined,
    shipping_country: undefined,
    currency: undefined,
  });

  const selectedProducts = watch('products');

  useEffect(() => {
    // we have to check for the loading
    // if no, it will cause an empty array to be set as the prop value

    if (isLoadingAddedProducts) return;

    setProp((props: ProductSectionProps) => {
      props.ids = selectedProducts.map((p) => p.id);
    });
  }, [isLoadingAddedProducts, selectedProducts, setProp]);

  return (
    <ToolbarSection
      title="Selected Products"
      value="product-section-products"
      props={null}
      getSummary={() => {
        return `Products: ${selectedProducts.length}`;
      }}
    >
      <ToolbarSectionItem fullWidth>
        <ControlledAutocomplete
          label="Products"
          placeholder="Search for products"
          inputValue={productsQuery}
          multiple
          renderTags={() => null}
          getOptionLabel={(option) =>
            typeof option === 'string' ? option : option.name
          }
          onInputChange={(_, value) => setProductsQuery(value)}
          InputProps={autocompleteInputProps}
          isOptionEqualToValue={(option, value: Product | number) =>
            typeof value === 'number'
              ? option.id === value
              : option.id === value.id
          }
          filterOptions={(x) => x}
          options={allProducts?.results?.results.map((p) => p._source) ?? []}
          renderOption={(props, option) => (
            <ProductListItem product={option} {...props} />
          )}
          name="products"
          control={control}
        />

        {Boolean(selectedProducts.length) && (
          <>
            <Typography className="mt-4 font-semibold">
              Added products ({selectedProducts.length})
            </Typography>
            <ul className="m-0 mt-2 max-h-[300px] list-none space-y-2 overflow-x-hidden overflow-y-scroll p-0">
              {selectedProducts.map((p) => (
                <ProductListItem
                  key={p.id}
                  product={p}
                  onDelete={() => {
                    setValue(
                      'products',
                      selectedProducts.filter((p2) => p2.id !== p.id),
                    );
                  }}
                />
              ))}
            </ul>
          </>
        )}
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const DynamicProductsSection = () => {
  const {
    queryParams,
    actions: { setProp },
  } = useNode((node) => {
    const props = node.data.props as ProductSectionProps;
    return {
      queryParams: props.queryParams,
    };
  });
  const currency = useActualCurrency();
  const shippingCountry = useActualShippingCountry();

  const { categories, isLoading } = useCategories();
  const { control, watch } = useForm<{ categoryId: number | null }>({
    values: {
      categoryId:
        categories?.length && queryParams?.category
          ? categories.find((c) => c.name === queryParams.category)?.id || null
          : null,
    },
  });
  const categoryId = watch('categoryId');

  const isDynamicDisabled = isGetProductsDisabled(queryParams);

  const { products } = useProducts(
    {
      ...queryParams,
      withAggs: false,
      currency: currency || undefined,
      shipping_country: shippingCountry || undefined,
    },
    {
      isDisabled: isDynamicDisabled,
    },
  );

  useEffect(() => {
    if (isLoading) return;
    if (categoryId) {
      const category = categories?.find((c) => c.id === categoryId);
      if (!category) return;
      setProp((props: ProductSectionProps) => {
        set(props, queryPropKeys.category, category.name ?? null);
      });
    }
  }, [categoryId, isLoading, setProp, categories]);

  return (
    <ToolbarSection
      title="Query Products"
      value="product-section-query-products"
      props={null}
      getSummary={() =>
        `Products: ${isDynamicDisabled ? 0 : products?.total ?? 0}`
      }
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput
          propKey={queryPropKeys.q}
          label="Search"
          placeholder="Search"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          propKey={queryPropKeys.sort_by}
          label="Sort By"
          options={sortByOptions}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarTextInput
          propKey={queryPropKeys.min_price}
          label="Min Price"
          placeholder="Min Price"
          type="number"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarTextInput
          propKey={queryPropKeys.max_price}
          label="Max Price"
          placeholder="Max Price"
          type="number"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ControlledAutocompleteCategories
          control={control}
          name="categoryId"
          placeholder="Category"
          isOptionEqualToValue={(option, value) => {
            if (
              option instanceof FreeSoloNode ||
              value instanceof FreeSoloNode
            ) {
              return false;
            }

            return option.id === value.id;
          }}
          InputProps={autocompleteInputProps}
          label="Category"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarCheckbox
          propKey={queryPropKeys.free_shipping}
          label="Free Shipping"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarCheckbox
          propKey={queryPropKeys.with_discount}
          label="On Sale (with discounts)"
        />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const ProductSectionSettings = () => {
  return (
    <Accordion type="multiple">
      <ToolbarSection
        title="Settings"
        value="product-section-settings"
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

        <ToolbarSectionItem fullWidth>
          <ToolbarSelectInput
            label="Variant"
            propKey={propKeys.variant}
            options={variantOptions}
          />
        </ToolbarSectionItem>

        <ToolbarSectionItem fullWidth>
          <ToolbarCheckbox
            label="Carousel on mobile"
            propKey={propKeys.carouselOnMobile}
          />
        </ToolbarSectionItem>

        <ToolbarSectionItem fullWidth>
          <ToolbarTextInput
            type="number"
            label="Limit"
            propKey={propKeys.limit}
            placeholder="Limit"
          />
        </ToolbarSectionItem>
      </ToolbarSection>

      <SelectedProductsSection />
      <DynamicProductsSection />
    </Accordion>
  );
};

export default ProductSectionSettings;
