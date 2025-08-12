import { Sortable } from '@/components/dnd/Sortable';
import ControlledFormInput from '@/components/hookForm/ControlledFormInput';
import { ControlledFormRadio } from '@/components/hookForm/ControlledFormRadio';
import useMenu from '@/hooks/useMenu';
import { SellerProduct } from '@/types/products';
import { ProfileData } from '@/types/user';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { FormCheckbox } from '@/ui-kit/inputs';
import {
  DataGridRowSelection,
  DataGridColDef,
  NewDataTable,
  DataGridProps,
  DataGridRowActions,
} from '@/ui-kit/tables';
import { generateRandomId } from '@/utils/random-id';
import { restrictToVerticalAxis } from '@dnd-kit/modifiers';
import { Menu, Typography, Button } from '@mui/material';
import {
  CaretDown,
  DotsSixVertical,
  Trash,
  PencilLine,
  Plus,
} from '@phosphor-icons/react/dist/ssr';
import {
  useState,
  useMemo,
  useRef,
  useEffect,
  MouseEvent,
  useCallback,
} from 'react';
import {
  useFormContext,
  useFieldArray,
  useWatch,
  FieldPath,
  Controller,
  useForm,
  SubmitHandler,
} from 'react-hook-form';
import {
  NewUpdateProductFormValues as FormValues,
  TableVariant,
  NEW_UPDATE_PRODUCT_OPTION_ENUM as OPTION_ENUM,
} from './types';
import { useCurrencySymbol } from './hooks';
import { Chip } from '@/ui-kit/chip';
import { IconButton } from '@/ui-kit/buttons';
import { TopicText, StyledBox } from './styled';
import { ModalCardContainer, ModalContainer } from '@/ui-kit/containers';
import * as yup from 'yup';
import {
  newUpdateProductPriceSchema,
  newUpdateProductFormSchema,
} from './schema';
import { yupResolver } from '@hookform/resolvers/yup';
import { Divider } from '@/ui-kit/divider';
import { cx } from 'cva';
import { ControlledFormSelect } from '@/components/hookForm/ControlledFormSelect';
import { MenuItem } from '@/ui-kit/menu';
import { newUpdateProductSectionIds as sectionHeadingIds } from './constants';

interface EditVariantPriceFormValues {
  allPrices: number;
  selectedVariants: TableVariant[];
}

interface EditVariantFullFormValues {
  variant: TableVariant;
}

const editPriceSchema = yup.object({
  allPrices: newUpdateProductPriceSchema,
  selectedVariants: yup.array().of(
    yup.object({
      price: newUpdateProductPriceSchema,
    }),
  ),
});
const editVariantSchema = yup.object({
  variant: newUpdateProductFormSchema({ isEdit: null }).pick([
    'price',
    'sku',
    'barCode',
  ]),
});

const editVariantPriceDefaultValues: EditVariantPriceFormValues = {
  allPrices: 0,
  selectedVariants: [],
};

const editVariantFullDefaultValues: EditVariantFullFormValues = {
  variant: {
    barCode: '',
    clientId: undefined,
    dbId: undefined,
    price: 0,
    sku: '',
    stock: 0,
    title: '',
    values: [],
    deletedOnCreation: undefined,
  },
};

const AVAILABLE_OPTIONS = [
  OPTION_ENUM.SIZE,
  OPTION_ENUM.COLOR,
  OPTION_ENUM.MATERIAL,
  OPTION_ENUM.STYLE,
];

const MAX_OPTIONS = 3;

const getRowId = (row: Pick<TableVariant, 'dbId' | 'clientId'>) =>
  row.dbId?.toString() || row.clientId?.toString() || '';

const splitOptionTitle = (title: string) => {
  return title.split(' / ').map((t) => t.trim());
};

const EditVariantPriceModal = ({
  open,
  onClose,
  currencySymbol,
  values,
  onSucess,
}: {
  open: boolean;
  onClose: () => void;
  currencySymbol: string | undefined;
  values: Omit<EditVariantPriceFormValues, 'allPrices'> | undefined;
  onSucess: (
    updatedVariants: EditVariantPriceFormValues['selectedVariants'],
  ) => void;
}) => {
  const {
    control,
    formState: { isSubmitting },
    getValues,
    handleSubmit,
  } = useForm<EditVariantPriceFormValues>({
    defaultValues: editVariantPriceDefaultValues,
    resolver: yupResolver(editPriceSchema),
    values: {
      ...editVariantPriceDefaultValues,
      ...values,
    },
  });

  const { fields, replace } = useFieldArray({
    control,
    name: 'selectedVariants',
  });

  const onSubmit: SubmitHandler<EditVariantPriceFormValues> = (data) => {
    onSucess && onSucess(data.selectedVariants);
  };

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      mobileFullScreen={false}
      isCloseButton={false}
    >
      <ModalCardContainer title="Edit Prices" removeExtraCardPadding>
        <form
          className="flex flex-col gap-6 pt-6"
          onSubmit={(e) => {
            // we avoid to submit the parent form even if it's inside the modal
            // https://github.com/orgs/react-hook-form/discussions/3704#discussioncomment-265857
            e.stopPropagation();
            handleSubmit(onSubmit)(e);
          }}
        >
          <ControlledFormInput
            control={control}
            name="allPrices"
            label="Apply a price to all variants"
            placeholder="0. 00 $"
            endAdornment={
              <OutlinedButton
                className="min-h-0 px-6 py-2.5 text-xs/none"
                onClick={() => {
                  const variants = getValues('selectedVariants');
                  const price = getValues('allPrices');

                  variants.forEach((v) => {
                    v.price = price;
                  });
                  replace(variants);
                }}
              >
                Apply to all
              </OutlinedButton>
            }
            InputProps={{
              inputProps: {
                type: 'number',
                min: 0,
                // step: '0.01',
              },
            }}
          />
          <div>
            <Typography className="text-xs/none font-semibold">
              Selected variants ({fields.length})
            </Typography>

            {!!fields.length &&
              fields.map((field, index) => (
                <div
                  className={cx(
                    'flex items-center justify-between gap-6 border-b py-3',
                    index === fields.length - 1
                      ? 'border-transparent'
                      : 'border-grey-main',
                  )}
                  key={field.id}
                >
                  <Typography className="flex-[2] text-xs/normal font-semibold">
                    {field.title}
                  </Typography>
                  <div className="flex-1">
                    <ControlledFormInput
                      control={control}
                      name={`selectedVariants.${index}.price`}
                      placeholder="0. 00 $"
                      endAdornment={currencySymbol}
                      InputProps={{
                        inputProps: {
                          type: 'number',
                          min: 0,
                          // step: '0.01',
                        },
                      }}
                    />
                  </div>
                </div>
              ))}
          </div>
          <div className="flex flex-col items-center justify-between gap-3 md:flex-row md:gap-6">
            <ContainedButton
              size="large"
              className="h-12 w-full"
              type="submit"
              loading={isSubmitting}
            >
              Save
            </ContainedButton>
            <OutlinedButton
              size="large"
              className="h-12 w-full"
              onClick={() => onClose()}
            >
              Cancel
            </OutlinedButton>
          </div>
        </form>
      </ModalCardContainer>
    </ModalContainer>
  );
};

const EditVariantFullModal = ({
  open,
  onClose,
  currencySymbol,
  values,
  onSucess,
}: {
  open: boolean;
  onClose: () => void;
  currencySymbol: string | undefined;
  values: EditVariantFullFormValues | undefined;
  onSucess: (updatedVariant: EditVariantFullFormValues['variant']) => void;
}) => {
  const {
    control,
    formState: { isSubmitting },
    handleSubmit,
    watch,
  } = useForm<EditVariantFullFormValues>({
    defaultValues: editVariantFullDefaultValues,
    resolver: yupResolver(editVariantSchema),
    values: {
      ...editVariantFullDefaultValues,
      ...values,
    },
  });

  const title = watch('variant.title');

  const onSubmit: SubmitHandler<EditVariantFullFormValues> = (data) => {
    onSucess?.(data.variant);
  };

  return (
    <ModalContainer
      open={open}
      onClose={onClose}
      mobileFullScreen={false}
      isCloseButton={false}
    >
      <ModalCardContainer
        title="Edit Variant"
        subTitle={title}
        removeExtraCardPadding
      >
        <form
          className="flex flex-col gap-6 pt-6"
          onSubmit={(e) => {
            // we avoid to submit the parent form even if it's inside the modal
            // https://github.com/orgs/react-hook-form/discussions/3704#discussioncomment-265857
            e.stopPropagation();
            handleSubmit(onSubmit)(e);
          }}
        >
          <div className="flex flex-col gap-3">
            <Typography className="text-base/normal font-semibold">
              Price
            </Typography>
            <ControlledFormInput
              control={control}
              name="variant.price"
              label="Price"
              placeholder="0.00"
              endAdornment={currencySymbol}
              InputProps={{
                inputProps: {
                  type: 'number',
                  min: 0,
                  // step: '0.01',
                },
              }}
            />
          </div>
          <Divider flexItem />
          <div className="flex flex-col gap-3">
            <Typography className="text-base/normal font-semibold">
              Inventory
            </Typography>

            <div className="flex flex-col gap-4">
              <ControlledFormInput
                label="SKU (Stock Keeping Unit)"
                control={control}
                name={`variant.sku`}
                placeholder="000000000000"
              />
              <ControlledFormInput
                label="Barcode (ISBN, UPC, GTIN, etc.)"
                control={control}
                name={`variant.barCode`}
                placeholder="000000000000"
              />
            </div>
          </div>
          <div className="flex flex-col items-center justify-between gap-3 md:flex-row md:gap-6">
            <ContainedButton
              size="large"
              className="h-12 w-full"
              type="submit"
              loading={isSubmitting}
            >
              Save
            </ContainedButton>
            <OutlinedButton
              size="large"
              className="h-12 w-full"
              onClick={() => onClose()}
            >
              Cancel
            </OutlinedButton>
          </div>
        </form>
      </ModalCardContainer>
    </ModalContainer>
  );
};

const OptionValues = ({
  index,
  optionName,
}: {
  index: number;
  optionName: OPTION_ENUM;
}) => {
  const { control, setFocus } = useFormContext<FormValues>();
  const { fields, remove, append, move } = useFieldArray({
    name: `options.${index}.values`,
    control,
  });
  const lastValue = useWatch({
    control,
    name: `options.${index}.values.${fields.length - 1}.value`,
  });

  const getOptionPlaceholder = useCallback(
    (fieldIndex: number) => {
      if (fieldIndex > 0) return 'Add another value';
      switch (optionName) {
        case OPTION_ENUM.SIZE:
          return 'Small';
        case OPTION_ENUM.COLOR:
          return 'Red';
        case OPTION_ENUM.MATERIAL:
          return 'Cotton';
        case OPTION_ENUM.STYLE:
          return 'Casual';
      }
    },
    [optionName],
  );

  useEffect(() => {
    if (lastValue) {
      append(
        { value: '', clientId: generateRandomId() },
        { shouldFocus: false },
      );
    }
  }, [lastValue, append]);

  return (
    <div className="flex flex-col gap-3 pl-4">
      <Typography className="text-xs/normal">Option values</Typography>
      <Sortable
        items={fields}
        reorderItems={(_, from, to) => {
          return move(from, to);
        }}
        modifiers={[restrictToVerticalAxis]}
        renderItem={({
          item,
          ref,
          index: fieldIndex,
          attributes,
          listeners,
          handleProps,
          style,
        }) => {
          const name: FieldPath<FormValues> = `options.${index}.values.${fieldIndex}.value`;

          const nextName: FieldPath<FormValues> = `options.${index}.values.${
            fieldIndex + 1
          }.value`;

          return (
            <Controller
              key={item.id}
              name={name}
              render={({ field }) => {
                const showButtons = !!field.value;

                return (
                  <div
                    className="flex gap-1 md:gap-2"
                    ref={field.value ? ref : null}
                    style={style}
                  >
                    <IconButton
                      className={`p-0 text-text-secondary ${
                        showButtons ? 'visibile' : 'invisible'
                      }`}
                      {...attributes}
                      {...listeners}
                      {...handleProps}
                    >
                      <DotsSixVertical size={16} />
                    </IconButton>
                    <div className="flex-1 bg-white">
                      <ControlledFormInput
                        control={control}
                        name={name}
                        hideLabel
                        label={`Value ${fieldIndex + 1}`}
                        placeholder={getOptionPlaceholder(fieldIndex)}
                        onChange={(e) => {
                          if (e.target.value) {
                            field.onChange(e.target.value);
                          }
                        }}
                        inputProps={{
                          onKeyDown: (e) => {
                            if (e.key === 'Enter' && field.value) {
                              e.preventDefault();
                              setFocus(nextName);
                            }
                          },
                        }}
                      />
                    </div>
                    <IconButton
                      className={`p-0 text-text-secondary ${
                        showButtons ? 'visibile' : 'invisible'
                      }`}
                      onClick={() => {
                        remove(fieldIndex);
                      }}
                    >
                      <Trash size={16} />
                    </IconButton>
                  </div>
                );
              }}
            />
          );
        }}
      />
    </div>
  );
};

const VariantsTable = ({
  profile,
  product, // isEdit,
}: {
  profile: ProfileData | undefined;
  product: SellerProduct | undefined;
  isEdit: boolean | undefined;
}) => {
  const { control, getValues } = useFormContext<FormValues>();
  const { open, handleClick, handleClose, anchorEl } = useMenu();
  const [isOpenEditPriceModal, setIsOpenEditPriceModal] = useState(false);
  const [isOpenEditVariantModal, setIsOpenEditVariantModal] = useState(false);
  const [editVariant, setEditVariant] = useState<TableVariant | null>(null);
  const currencySymbol = useCurrencySymbol({ profile, product });

  const { fields, replace } = useFieldArray({
    control,
    name: 'variants',
  });
  const [menuOptionValues, setMenuOptionValues] = useState<
    {
      value: string;
      optionDbOrClientId: number | string | null;
    }[]
  >([]);
  const [rowSelection, setRowSelection] = useState<DataGridRowSelection>({});
  const [options] = useWatch({
    control,
    name: ['options'],
  });

  const selectedOptionValues = useMemo(() => {
    const selected: Record<(typeof menuOptionValues)[0]['value'], true> = {};

    menuOptionValues.forEach((o) => {
      const variantsThatHaveThisValue = fields.filter((v) => {
        const splitted = splitOptionTitle(v.title);
        return splitted.includes(o.value);
      });

      const areAllVariantsThatHaveThisValueSelected =
        variantsThatHaveThisValue.every((v) => !!rowSelection[getRowId(v)]);

      if (areAllVariantsThatHaveThisValueSelected && o.optionDbOrClientId) {
        selected[o.value] = true;
      }
    });
    return selected;
  }, [rowSelection, fields, menuOptionValues]);

  const doneOptions = useMemo(
    () =>
      options
        .filter((f) => f.values.some((v) => v.value))
        .map((o) => ({
          ...o,
          values: o.values.filter((v) => v.value),
        })),
    [options],
  );

  const oldOptions = useRef(doneOptions);

  const selectButtons = useMemo(() => {
    const buttons: {
      label: string;
      optionValues?: typeof menuOptionValues;
      all?: boolean;
      none?: boolean;
    }[] = [
      {
        label: 'All',
        all: true,
      },
      {
        label: 'None',
        none: true,
      },
    ];

    doneOptions.forEach((field) => {
      buttons.push({
        label: field.name,
        optionValues: field.values
          .filter((v) => v.value)
          .map((v) => ({
            optionDbOrClientId: field.dbId || field.clientId || null,
            value: v.value,
          })),
      });
    });
    return buttons;
  }, [doneOptions]);

  const columns = useMemo(() => {
    const columns: DataGridColDef<TableVariant>[] = [
      {
        header: 'Variant',
        accessorFn: (row) => row.title,
        cell: ({ row }) => {
          return (
            <Typography
              variant="inherit"
              className={
                row.original.deletedOnCreation
                  ? 'text-text-secondary line-through'
                  : ''
              }
            >
              {row.original.title}
            </Typography>
          );
        },
      },
      {
        header: 'Price',
        accessorFn: (row) => row.price,
        size: 300,
        cell: (params) => (
          <ControlledFormInput
            label="Price"
            hideLabel
            control={control}
            name={`variants.${params.row.index}.price`}
            type="number"
            endAdornment={currencySymbol}
            disabled={params.row.original.deletedOnCreation}
            InputProps={{
              inputProps: {
                min: 0,
                // step: '0.01',
              },
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
              },
            }}
          />
        ),
      },
      {
        header: 'Available',
        size: 200,
        accessorFn: (row) => row.stock,
        cell: (params) => (
          <ControlledFormInput
            label="Stock"
            hideLabel
            control={control}
            name={`variants.${params.row.index}.stock`}
            disabled={params.row.original.deletedOnCreation}
            InputProps={{
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
              },
            }}
          />
        ),
      },
      {
        header: 'SKU',
        size: 200,
        accessorFn: (row) => row.sku,
        cell: (params) => (
          <ControlledFormInput
            label="SKU (Stock Keeping Unit)"
            hideLabel
            control={control}
            name={`variants.${params.row.index}.sku`}
            placeholder="000000000000"
            disabled={params.row.original.deletedOnCreation}
            InputProps={{
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
              },
            }}
          />
        ),
      },
      {
        header: 'Barcode',
        size: 200,
        accessorFn: (row) => row.barCode,
        cell: (params) => (
          <ControlledFormInput
            name={`variants.${params.row.index}.barCode`}
            control={control}
            label="Barcode (ISBN, UPC, GTIN, etc.)"
            placeholder="000000000000"
            hideLabel
            disabled={params.row.original.deletedOnCreation}
            InputProps={{
              onClick: (e) => {
                e.preventDefault();
                e.stopPropagation();
              },
            }}
          />
        ),
      },
      {
        header: 'Actions',
        cell: (params) => {
          return (
            <DataGridRowActions
              {...params}
              actions={[
                <DataGridRowActions.Action
                  key="edit"
                  label="Edit"
                  icon={<PencilLine size={16} />}
                  onClick={() => {
                    setEditVariant(params.row.original);
                    setIsOpenEditVariantModal(true);
                  }}
                />,
              ]}
            />
          );
        },
      },
    ];

    return columns;
  }, [control, currencySymbol]);

  const handleClickSelectButton = (
    e: MouseEvent<HTMLButtonElement>,
    values: typeof menuOptionValues | undefined,
  ) => {
    setMenuOptionValues(values || []);
    handleClick(e);
  };

  const handleSelectionOptionValue = (
    checked: boolean,
    o: (typeof menuOptionValues)[number],
  ) => {
    const variants = getValues('variants');

    const newRowSelection = { ...rowSelection };
    variants.forEach((variant) => {
      const splitted = splitOptionTitle(variant.title);
      if (!splitted.includes(o.value)) return;

      if (checked) {
        newRowSelection[getRowId(variant)] = true;
      } else {
        delete newRowSelection[getRowId(variant)];
      }
    });

    setRowSelection(newRowSelection);
  };

  const onClickAll = () => {
    const allIds = fields.map((f) => f.dbId || f.clientId);

    if (allIds.length === 0 || allIds.every((k) => k && rowSelection[k])) {
      return;
    }

    const newRowSelection = allIds.reduce((acc, key) => {
      if (!key) {
        return acc;
      }

      (acc as DataGridRowSelection)[key] = true;
      return acc;
    }, {} satisfies DataGridRowSelection);

    setRowSelection(newRowSelection);
  };

  const onClickNone = () => {
    if (Object.keys(rowSelection).length === 0) return;
    setRowSelection({});
  };

  // const handleDelete = useCallback(
  //   (/* rows: Row<TableVariant>[] */) => {
  //     throw new Error('Not implemented');
  //     if (isEdit) {
  //       // TODO: Handle edit cases
  //       throw new Error('Not implemented');
  //     }
  //     // TODO: We need to handle when we select all variants that match an one or different option values,
  //     // for example if I have Small / Red, Small / Blue, Small / Black
  //     // and I mark as deleted to only Small / Black,
  //     // then it should delete the value Black and keep the rest.
  //     // keeping: Small / Red, Small / Blue
  //     //
  //     // Other case is having Small / Red, Small / Blue, Small / Black ,
  //     // and I mark all, then it should delete all options, in this case Size and Color
  //     // causing this to clear all the table
  //     //
  //     // Other case is having Small / Red, Small / Blue, Small / Black , Medium / Red, Medium / Blue, Medium / Black ,
  //     // and I delete Medium / Red
  //     // then it should not really remove it but keep it in the table as "disabled"
  //     // and keep all other Medium options editable
  //
  //     // replace(variants);
  //     // setRowSelection({});
  //   },
  //   [isEdit],
  // );

  const selectionPanelActions = useMemo<
    DataGridProps<TableVariant>['selectionPanelActions']
  >(() => {
    const selectedCount = Object.keys(rowSelection).length;
    const actions: DataGridProps<TableVariant>['selectionPanelActions'] = [
      // {
      //   text: 'Delete Variant',
      //   startIcon: <Trash size={12} />,
      //   onClick: handleDelete,
      // },
    ];

    if (selectedCount === 1) {
      actions.push({
        text: 'Edit Variant',
        onClick: () => {
          setIsOpenEditVariantModal(true);
        },
      });
    }

    actions.push({
      text: 'Edit Prices',
      onClick: () => {
        setIsOpenEditPriceModal(true);
      },
    });
    return actions;
  }, [rowSelection]);

  const editSelectedVariants = useMemo(() => {
    if (!isOpenEditPriceModal && !isOpenEditVariantModal) return [];
    const variants = getValues('variants');
    return variants.filter((f) => rowSelection[getRowId(f)]);
  }, [isOpenEditPriceModal, isOpenEditVariantModal, rowSelection, getValues]);

  useEffect(() => {
    // we need to generate the title using the values of the options
    // for this we need to take the first value of the options array,
    // then the other values of the second option, then the other values of the third option, etc.
    // we need to do this recursively
    // we need to generate a title for each variant
    // INFO: THANKS GOD IT WORKS, NO TOUCH
    const variants: TableVariant[] = [];
    const myOptions = doneOptions;

    let changed = false;
    const olds = getValues(`variants`);

    let optionsCount = 0;
    const allOptionValues: (typeof myOptions)[0]['values'][] = [];

    for (const option of myOptions) {
      optionsCount = option.values.length * (optionsCount || 1);
      allOptionValues.push(option.values);
    }

    const someValueGotDeleted = olds.length > optionsCount;
    const someValueGotAdded = olds.length < optionsCount;
    let someOptionGotSorted = false;
    let someValueGotSorted = false;

    // check if some option got sorted
    if (!someValueGotDeleted && !someValueGotAdded) {
      someOptionGotSorted = ![...oldOptions.current].every(
        (o, index) =>
          o.dbId === myOptions[index]?.dbId &&
          o.clientId === myOptions[index]?.clientId,
      );
    }

    //check if some value got sorted
    if (!someValueGotDeleted && !someValueGotAdded && !someOptionGotSorted) {
      const allOldOptionValues = oldOptions.current.map((o) => o.values);

      allOptionValues.forEach((values, index) => {
        if (someValueGotSorted) return;

        const oldValues = allOldOptionValues[index];

        if (values?.length !== oldValues?.length) {
          return;
        }

        values.forEach((v, i) => {
          if (v.clientId !== oldValues[i].clientId) {
            someValueGotSorted = true;
          }
        });
      });
    }

    const generateVariantTitle = (
      myOptions: typeof options,
      index: number,
      title: string,
      usedValues: {
        optionId: number | string | null;
        value: string;
      }[] = [],
    ) => {
      const option = myOptions[index];

      if (!option) {
        let old: (typeof olds)[number] | undefined;
        const splitted = splitOptionTitle(title);

        if (someValueGotDeleted) {
          old = olds.find(
            (o) =>
              o.title === title || splitted.every((s) => o.title.includes(s)),
          );
        } else if (someValueGotAdded) {
          old = olds.find((o) =>
            splitted.every((s) => {
              const splittedOld = splitOptionTitle(o.title);
              return (
                splittedOld.includes(s) &&
                splittedOld.length === splitted.length
              );
            }),
          );
        } else if (someOptionGotSorted || someValueGotSorted) {
          old = olds.find((o) => splitted.every((s) => o.title.includes(s)));
        } else {
          old = olds[variants.length];
        }

        if (old?.title !== title || someValueGotDeleted || someValueGotSorted) {
          changed = true;
        }

        const variant: TableVariant = {
          title,
          price: old?.price || 0,
          stock: old?.stock || 0,
          sku: old?.sku || '',
          barCode: old?.barCode || '',
          values: usedValues,
          dbId: old?.dbId,
          clientId: old?.clientId || generateRandomId(),
          deletedOnCreation: old?.deletedOnCreation,
        };

        variants.push(variant);

        return;
      }

      option.values.forEach((value) => {
        const newTitle = [title, value.value]
          .filter(Boolean)
          .join(' / ')
          .trim();
        const newUsedValues = [
          ...usedValues,
          {
            optionId: option?.dbId || option?.clientId || null,
            value: value.value,
          },
        ];
        generateVariantTitle(myOptions, index + 1, newTitle, newUsedValues);
      });
    };

    myOptions.length && generateVariantTitle(myOptions, 0, '');

    if (!myOptions.length && olds.length) {
      changed = true;
    }

    if (changed) {
      replace(variants);
    }
    oldOptions.current = myOptions;
  }, [doneOptions, replace, getValues]);

  if (!doneOptions.length) return null;

  return (
    <div className="mt-6 flex flex-col gap-3">
      <EditVariantPriceModal
        open={isOpenEditPriceModal}
        onClose={() => setIsOpenEditPriceModal(false)}
        currencySymbol={currencySymbol}
        values={{
          selectedVariants: editSelectedVariants,
        }}
        onSucess={(updatedVariants) => {
          const old = getValues(`variants`);
          const newVariants: TableVariant[] = [];

          old.forEach((v) => {
            const foundVariant = updatedVariants.find((sv) => {
              return getRowId(v) === getRowId(sv);
            });

            if (foundVariant) {
              v.price = foundVariant.price;
            }

            newVariants.push(v);
          });
          // for some reason, when updating with replace,
          // the table still shows the old prices even if they were updated (we used console.log(fields) and they were correctly updated)
          // the table only shows the new prices when we use setTimeout
          replace([]);
          setTimeout(() => {
            replace(newVariants);
            setIsOpenEditPriceModal(false);
          }, 0);
        }}
      />
      <EditVariantFullModal
        open={isOpenEditVariantModal}
        onClose={() => {
          setIsOpenEditVariantModal(false);
          setEditVariant(null);
        }}
        values={{
          variant: editVariant || editSelectedVariants?.[0],
        }}
        currencySymbol={currencySymbol}
        onSucess={(updatedVariant) => {
          const old = getValues(`variants`);
          let index: number | undefined = undefined;
          let found: (typeof old)[number] | null = null;
          const newVariants: TableVariant[] = [];

          old.forEach((f, i) => {
            if (getRowId(f) === getRowId(updatedVariant)) {
              found = f;
              index = i;
            }

            newVariants.push(f);
          });

          if (found && index !== undefined) {
            found = Object.assign(found, updatedVariant);
            fields[index] = found;

            replace([]);
            setTimeout(() => {
              replace(newVariants);
              setIsOpenEditVariantModal(false);
            }, 0);
          }
        }}
      />
      <Menu
        open={open}
        anchorEl={anchorEl}
        onClose={handleClose}
        className="z-50"
        slotProps={{
          paper: {
            className:
              'px-4 py-3 w-40 rounded-sm shadow-none border border-solid border-grey-main',
          },
        }}
        MenuListProps={{
          className: 'space-y-4',
        }}
      >
        {menuOptionValues.map((ov) => {
          return (
            <li
              key={`${ov.optionDbOrClientId} - ${ov.value}`}
              className="flex gap-2"
              role="menuitem"
            >
              <FormCheckbox
                label={ov.value}
                checked={selectedOptionValues[ov.value] || false}
                onChange={(_, checked) => {
                  handleSelectionOptionValue(checked, ov);
                }}
              />
            </li>
          );
        })}
      </Menu>

      <div className="flex items-center gap-4">
        <Typography className="text-sm/none font-medium text-text-secondary">
          Select
        </Typography>
        {selectButtons.map((b) => {
          let onClick = (e: MouseEvent<HTMLButtonElement>) =>
            handleClickSelectButton(e, b.optionValues);
          if (b.all) onClick = onClickAll;
          if (b.none) onClick = onClickNone;

          return (
            <Button
              className="min-h-0 gap-1 p-0"
              key={b.label}
              onClick={onClick}
              endIcon={
                b.optionValues?.length ? (
                  <CaretDown weight="bold" size={16} />
                ) : null
              }
            >
              {b.label}
            </Button>
          );
        })}
      </div>

      <div className="overflow-hidden rounded-[10px] border border-grey-main">
        <NewDataTable
          hideFooter
          hideToolbar
          columns={columns}
          data={fields}
          containerVariant="none"
          checkboxSelection
          rowSelection={rowSelection}
          onRowSelectionChange={setRowSelection}
          getRowId={getRowId}
          selectionPanelActions={selectionPanelActions}
          getRowHeight={() => 90}
        />
      </div>
    </div>
  );
};

const VariantsSection = ({
  profile,
  product,
  isEdit,
}: {
  profile: ProfileData | undefined;
  product: SellerProduct | undefined;
  isEdit: boolean | undefined;
}) => {
  const {
    control,
    getValues,
    formState: {
      errors: { options: optionsErrors },
    },
    trigger,
  } = useFormContext<FormValues>();
  const { remove, append, fields, update, move } = useFieldArray({
    control,
    name: 'options',
  });

  const updateEditing = async (index: number, editing: boolean) => {
    const old = getValues(`options.${index}`);

    if (editing === false) {
      const value = await trigger(`options.${index}.values`, {
        shouldFocus: true,
      });

      if (!value) return;
    }

    const newValues = old.values.filter((v) => v.value) as typeof old.values;
    // we make sure to add a least one empty one
    // so it won't add repeated empty ones due to the useEffect inside OptionValues
    newValues.push({ value: '', clientId: generateRandomId() });

    update(index, {
      ...old,
      isEditing: editing,
      values: newValues,
    });
  };

  return (
    <StyledBox>
      <TopicText id={sectionHeadingIds.variants}>Variants</TopicText>

      <div className="flex flex-col gap-3">
        <Sortable
          items={fields}
          modifiers={[restrictToVerticalAxis]}
          reorderItems={(_, from, to) => {
            move(from, to);
          }}
          renderItem={({
            item,
            index,
            attributes,
            listeners,
            ref,
            style,

            handleProps,
          }) => {
            const name: FieldPath<FormValues> = `options.${index}.name`;
            const DragButton = () => (
              <IconButton
                className="p-0 text-text-secondary"
                {...attributes}
                {...listeners}
                {...handleProps}
              >
                <DotsSixVertical size={18} />
              </IconButton>
            );

            const TrashButton = ({ size = 16 }: { size?: number }) => (
              <IconButton
                className="p-0 text-text-secondary"
                onClick={() => {
                  remove(index);
                }}
              >
                <Trash size={size} />
              </IconButton>
            );

            return (
              <Controller
                name={name}
                control={control}
                render={({ field }) => (
                  <div
                    className={`flex flex-col gap-3 rounded-[10px] border bg-white p-4 ${
                      optionsErrors?.length &&
                      optionsErrors?.[index] &&
                      !item.isEditing
                        ? 'border-error-main'
                        : 'border-grey-main '
                    }`}
                    ref={ref}
                    key={item.id}
                    style={style}
                  >
                    {item.isEditing ? (
                      <>
                        <div className="flex items-center justify-between">
                          <Typography className="text-sm/normal font-semibold">
                            Create variant
                          </Typography>
                          <ContainedButton
                            className="min-h-0 px-6 py-2.5"
                            onClick={() => updateEditing(index, false)}
                          >
                            Save
                          </ContainedButton>
                        </div>
                        <div className="flex flex-col gap-3">
                          <div className="hidden w-full md:block">
                            <ControlledFormRadio
                              control={control}
                              name={name}
                              label="Option name"
                              row
                              getStartGroupContent={() => <DragButton />}
                              getEndGroupContent={() => <TrashButton />}
                              options={AVAILABLE_OPTIONS.map((o) => ({
                                label: o,
                                value: o,
                              }))}
                              slotProps={{
                                root: { className: 'w-full' },
                                radioInputContainer: {
                                  className: 'flex-1',
                                },
                                label: {
                                  className: 'text-xs/normal',
                                },
                                radioGroup: { className: 'gap-2' },
                                radioInput: {
                                  slotProps: {
                                    root: {
                                      className: 'w-full',
                                    },
                                    formControlLabel: {
                                      className: `px-3 py-2 rounded-[10px] border`,
                                    },
                                    radio: {
                                      className: 'h-[18px] w-[18px]',
                                    },
                                  },
                                },
                              }}
                            />
                          </div>

                          <div className="flex w-full items-center gap-1 md:hidden">
                            <DragButton />
                            <ControlledFormSelect
                              name={name}
                              control={control}
                              label="Option name"
                              hideLabel
                            >
                              {AVAILABLE_OPTIONS.map((o) => (
                                <MenuItem key={o} value={o}>
                                  {o}
                                </MenuItem>
                              ))}
                            </ControlledFormSelect>
                            <TrashButton />
                          </div>

                          <OptionValues
                            index={index}
                            optionName={field.value}
                          />
                        </div>
                      </>
                    ) : (
                      <div className="flex items-center justify-between">
                        <div className="flex gap-3">
                          <DragButton />
                          <div className="flex flex-col gap-2">
                            <Typography className="text-sm/normal font-semibold">
                              {item.name}
                            </Typography>
                            <div className="flex items-center gap-2">
                              {item.values
                                .filter((v) => v.value)
                                .map((i) => (
                                  <Chip key={i.value} label={i.value} />
                                ))}
                            </div>
                          </div>
                        </div>

                        <div className="flex items-center gap-4">
                          <IconButton className="p-0 text-text-secondary">
                            <PencilLine
                              size={18}
                              onClick={() => updateEditing(index, true)}
                            />
                          </IconButton>
                          <TrashButton size={18} />
                        </div>
                      </div>
                    )}
                  </div>
                )}
              />
            );
          }}
        />
        {fields.length < MAX_OPTIONS && (
          <div>
            <Button
              startIcon={<Plus size={16} />}
              className="min-h-0 p-0"
              onClick={() => {
                append({
                  dbId: undefined,
                  name: AVAILABLE_OPTIONS[0],
                  isEditing: true,
                  clientId: generateRandomId(),
                  values: [
                    {
                      value: '',
                      clientId: generateRandomId(),
                    },
                  ],
                });
              }}
            >
              Add options like size or color
            </Button>
          </div>
        )}
      </div>

      <VariantsTable profile={profile} product={product} isEdit={isEdit} />
    </StyledBox>
  );
};

export default VariantsSection;
