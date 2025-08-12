import useCategories from '@/hooks/queries/useCategories';
import { Category } from '@/types/categories';
import { FormInput, FormInputProps } from '@/ui-kit/inputs';
import { Skeleton } from '@/ui-kit/skeleton';
import { CaretDown } from '@phosphor-icons/react';
import { TreeSelectProps } from 'mui-tree-select';
import dynamic from 'next/dynamic';
import { useMemo } from 'react';
import {
  FieldValues,
  useController,
  UseControllerProps,
} from 'react-hook-form';

const TreeSelect = dynamic(() => import('mui-tree-select'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[73px] flex-col gap-2">
      <Skeleton height={16} width="100%" variant="rounded" />
      <Skeleton height={49} width="100%" variant="rounded" />
    </div>
  ),
});

class TreeNode {
  value: Category;

  categories: Category[];

  constructor(value: Category, categories: Category[]) {
    this.value = value;
    this.categories = categories;
  }

  getParent(): TreeNode | null {
    if (this.value.parentId == null) {
      return null;
    }

    const category = this.categories.find((c) => c.id === this.value.parentId);

    if (!category) return null;

    return new TreeNode(category, this.categories);
  }

  getChildren(): TreeNode[] | null {
    const n = this.value;

    if (n === null)
      return this.categories.map((c) => new TreeNode(c, this.categories));

    if (n.children?.length === 0) return null;

    return n?.children?.map((c) => new TreeNode(c, this.categories)) ?? null;
  }

  toString() {
    return this.value.name;
  }
}

type ControlledAutocompleteCategoriesProps<
  A,
  Multiple extends boolean | undefined,
  DisableClearable extends boolean | undefined,
  FreeSolo extends boolean | undefined,
  T extends FieldValues,
> = Omit<
  TreeSelectProps<A, Multiple, DisableClearable, FreeSolo>,
  'getChildren' | 'getParent' | 'options'
> &
  UseControllerProps<T> &
  Omit<FormInputProps, 'onChange'>;

export const ControlledAutocompleteCategories = <
  Multiple extends boolean | undefined,
  DisableClearable extends boolean | undefined,
  FreeSolo extends boolean | undefined,
  T extends FieldValues,
>({
  name,
  control,
  label,
  placeholder,
  helperText,
  InputProps,
  InputLabelProps,
  open,
  onOpen,
  ...props
}: Omit<
  ControlledAutocompleteCategoriesProps<
    Category,
    Multiple,
    DisableClearable,
    FreeSolo,
    T
  >,
  'renderInput'
>) => {
  const {
    field: { onChange, value, ...field },
    fieldState: { error },
  } = useController({ name, control });
  const { categories, treeCategories } = useCategories();
  const category = useMemo(() => {
    return categories?.find((c) => {
      if (typeof value === 'string') {
        return c.name === value;
      } else if (typeof value === 'number') {
        return c.id === value;
      }

      return c.id === value?.id;
    });
  }, [categories, value]);

  const actualValue = category
    ? new TreeNode(category as Category, treeCategories as Category[])
    : null;

  return (
    <TreeSelect
      {...field}
      open={open}
      onOpen={onOpen}
      isBranchSelectable={() => true}
      getChildren={(node) => {
        const n = node as TreeNode | null;

        return n
          ? n?.getChildren()
          : treeCategories?.map(
              (c) => new TreeNode(c as Category, treeCategories as Category[]),
            );
      }}
      getParent={(node) => {
        const n = node as TreeNode;

        return n.getParent();
      }}
      value={actualValue}
      onChange={(_, v) => {
        const va = v as TreeNode | null;
        onChange(va?.value.id ?? null);
      }}
      renderInput={(params) => {
        const hasValue =
          params.inputProps['aria-expanded'] === false &&
          params.inputProps['value'];
        const disabled = params?.disabled;

        // eslint-disable-next-line @typescript-eslint/no-unused-vars
        const { ...rest } = field;

        return (
          <FormInput
            {...params}
            {...rest}
            InputProps={{
              ...params.InputProps,
              ...InputProps,
            }}
            InputLabelProps={InputLabelProps}
            ref={params.InputProps.ref}
            errorMessage={error?.message}
            label={label}
            placeholder={placeholder}
            helperText={helperText}
            sx={{
              ...(!disabled && {
                '& .MuiAutocomplete-input:hover': {
                  cursor: hasValue && !props.freeSolo ? 'pointer' : 'text',
                },
              }),
            }}
            endAdornment={
              disabled || props?.freeSolo ? null : (
                <CaretDown size={18} color="#333E5C" />
              )
            }
            endAdornmentProps={{
              disablePointerEvents: true,
            }}
          />
        );
      }}
    />
  );
};
