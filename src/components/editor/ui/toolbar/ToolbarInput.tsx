/* eslint-disable @typescript-eslint/no-explicit-any */
import { FormInput, InputLabel, FormCheckbox } from '@/ui-kit/inputs';
import { FormSelect } from '@/ui-kit/inputs';
import * as ToggleGroup from '@radix-ui/react-toggle-group';
import { useNode } from '@craftjs/core';
import {
  ComponentPropsWithoutRef,
  useCallback,
  useEffect,
  useId,
  useMemo,
  useState,
} from 'react';
import { ClickAwayListener, IconButton } from '@mui/material';
import { X } from '@phosphor-icons/react';
import { cx } from 'cva';
import { HexAlphaColorPicker } from 'react-colorful';
import { color } from '@uiw/color-convert';
import colorNameToHex, { ColorKeywords } from '@uiw/react-color-name';
import { get } from '@/utils/specific/get';
import { set } from '@/utils/specific/set';
import { Tooltip } from '@/ui-kit/tooltips';

type InputProps = ComponentPropsWithoutRef<typeof FormInput>;
type SelectProps = ComponentPropsWithoutRef<typeof FormSelect>;
type InputDimensionType = 'px' | '%' | 'rem';

const inputDimensions: {
  value: InputDimensionType;
  label: string;
}[] = [
  {
    value: 'px',
    label: 'px',
  },
  {
    value: '%',
    label: '%',
  },
  {
    value: 'rem',
    label: 'rem',
  },
];

const Input = ({
  label,
  ...props
}: Omit<InputProps, 'onChange'> & {
  onChange: (value: string | undefined) => void;
}) => {
  const hasValue = !!props.value;

  return (
    <FormInput
      {...props}
      onChange={(e) => props.onChange(e.target.value)}
      label={
        <span
          className={cx(
            'flex items-center gap-2',
            hasValue && 'text-primary-main',
          )}
        >
          {label}

          {hasValue && (
            <Tooltip title="Clear" disableInteractive>
              <IconButton
                size="small"
                className="p-0 text-primary-main"
                onClick={() => props.onChange(undefined)}
              >
                <X size={10} />
              </IconButton>
            </Tooltip>
          )}
        </span>
      }
      InputProps={{
        autoComplete: 'off',
        slotProps: {
          root: {
            className: 'min-h-0 h-8 p-0',
          },
        },
        ...props.InputProps,
      }}
      endAdornmentProps={{
        className: 'h-full max-h-none',
      }}
    />
  );
};

const Select = (props: SelectProps) => {
  return (
    <FormSelect
      {...props}
      SelectProps={{
        slotProps: {
          root: {
            className: 'min-h-0 h-8 p-0',
          },
        },
        native: true,
        displayEmpty: true,
      }}
    />
  );
};

const getNumber = (value: string | undefined): string => {
  // it allows only numbers even negative
  return value?.replace(/[^0-9-]/g, '') || '';
};

export const ToolbarTextInput = ({
  propKey,
  ...props
}: InputProps & {
  propKey: string;
}) => {
  const {
    actions: { setProp },
    propValue,
  } = useNode((node) => {
    const value = get(node.data.props, propKey);

    return {
      propValue: value,
    };
  });

  const handleChange = useCallback(
    (value: string | undefined) => {
      setProp((props: Record<string, any>) => {
        set(props, propKey, value);
      }, 500);
    },
    [propKey, setProp],
  );

  return (
    <Input
      {...props}
      value={propValue ? propValue : ''}
      onChange={(e) => handleChange(e)}
    />
  );
};

export const ToolbarDimensionInput = ({
  propKey,
  index,
  allowedUnits,
  ...props
}: InputProps & {
  propKey: string;
  allowedUnits?: ('px' | 'rem' | '%')[];
  index?: number;
}) => {
  const {
    actions: { setProp },
    propValue,
    suffix,
  } = useNode((node) => {
    const originalValue = get(node.data.props, propKey);
    const value = Array.isArray(originalValue)
      ? originalValue?.[index || 0]
      : originalValue;

    const suffix = value?.match(/px|rem|%|em/g)?.[0] as InputDimensionType;
    return {
      propValue: getNumber(value),
      suffix,
    };
  });

  const handleChange = useCallback(
    (value: string | undefined, actualSelected: InputDimensionType) => {
      setProp((props: Record<string, any>) => {
        const suffix = actualSelected;

        const newValue = value ? `${getNumber(value)}${suffix}` : '';

        if (index === undefined) {
          if (Array.isArray(get(props, propKey))) {
            console.error('props[propKey] is an array, but index is undefined');
          }
          return set(props, propKey, newValue);
        }

        set(props, propKey, get(props, propKey) || []);
        set(props, `${propKey}.${index}`, newValue);
      }, 500);
    },
    [propKey, setProp, index],
  );

  const allowedDimensions = useMemo(
    () =>
      inputDimensions.filter(
        (d) => allowedUnits?.includes(d.value) || allowedUnits === undefined,
      ),
    [allowedUnits],
  );

  const defaultSuffix = allowedDimensions[0].value;

  return (
    <Input
      endAdornment={
        <div className="w-6">
          {allowedDimensions && allowedDimensions.length <= 1 ? (
            <div className="pointer-events-none">
              {allowedDimensions[0].label}
            </div>
          ) : (
            <select
              className="h-full appearance-none border-none bg-transparent px-1 outline-none"
              value={suffix || defaultSuffix}
              onChange={(e) => {
                const newSelected = e.target.value as InputDimensionType;
                handleChange(propValue, newSelected);
              }}
            >
              {allowedDimensions.map((d) => (
                <option key={d.value} value={d.value}>
                  {d.label}
                </option>
              ))}
            </select>
          )}
        </div>
      }
      {...props}
      value={propValue ? propValue : ''}
      onChange={(value) => handleChange(value, suffix || defaultSuffix)}
    />
  );
};

export const ToolbarSelectInput = ({
  options,
  propKey,
  ...props
}: Omit<SelectProps, 'children'> & {
  propKey: string;
  options: {
    label: string;
    value: string | undefined | null;
  }[];
}) => {
  const {
    actions: { setProp },
    propValue,
  } = useNode((node) => {
    const value = get(node.data.props, propKey);

    return {
      propValue: value,
    };
  });

  return (
    <Select
      value={propValue || ''}
      {...props}
      onChange={(e) => {
        setProp((props: Record<string, any>) => {
          set(props, propKey, e.target.value);
        });
      }}
    >
      {options.map((o) => (
        <option key={o.value} value={o.value || ''}>
          {o.label}
        </option>
      ))}
    </Select>
  );
};

export const ToolbarColorInput = ({
  propKey,
  ...props
}: { propKey: string } & InputProps) => {
  const {
    actions: { setProp },
    propValue,
  } = useNode((node) => {
    if (!propKey) return;

    const value = get(node.data.props, propKey);

    return {
      propValue: value,
    };
  });
  const [value, setValue] = useState('');
  const [open, setOpen] = useState(false);

  const setColor = (newColor: string) => {
    setProp((props: Record<string, any>) => {
      set(props, propKey, newColor);
    }, 500);
  };

  const handleTooltipClose = () => {
    setOpen(false);
  };

  const handleTooltipOpen = () => {
    setOpen(true);
  };

  useEffect(() => {
    setValue(propValue || '');
  }, [propValue]);

  return (
    <Input
      {...props}
      value={value}
      startAdornment={
        <ClickAwayListener onClickAway={handleTooltipClose}>
          <div>
            <Tooltip
              onClose={handleTooltipClose}
              open={open}
              disableFocusListener
              disableHoverListener
              disableTouchListener
              placement="left"
              title={
                <HexAlphaColorPicker
                  color={
                    colorNameToHex(propValue as keyof ColorKeywords) ||
                    color(propValue || '').hex ||
                    propValue
                  }
                  onChange={(color) => {
                    setColor(color);
                  }}
                  style={{
                    boxShadow: 'none',
                  }}
                />
              }
            >
              <button
                onClick={open ? handleTooltipClose : handleTooltipOpen}
                style={{
                  backgroundColor: value,
                }}
                className="h-4 w-4 cursor-pointer rounded border-2 border-black"
                aria-label="Pick a color"
              />
            </Tooltip>
          </div>
        </ClickAwayListener>
      }
      startAdornmentProps={{
        className: 'pl-1',
      }}
      onChange={(value) => {
        setValue(value || '');
        const hex = colorNameToHex(value as keyof ColorKeywords);

        // check if it's a valid color
        if (value && !hex && !color(value || '').hex) {
          return;
        }

        const myColor = value;
        setColor(myColor || '');
      }}
    />
  );
};

export const ToolbarCheckbox = ({
  propKey,
  ...props
}: { propKey: string } & ComponentPropsWithoutRef<typeof FormCheckbox>) => {
  const {
    actions: { setProp },
    propValue,
  } = useNode((node) => {
    if (!propKey) return;

    const value = get(node.data.props, propKey);

    return {
      propValue: value,
    };
  });

  return (
    <FormCheckbox
      {...props}
      onChange={(e) => {
        setProp((props: Record<string, any>) => {
          set(props, propKey, e.target.checked);
        });
      }}
      checked={propValue}
    />
  );
};

export const ToolbarToggleGroup = ({
  propKey,
  options,
  type,
  disableUnselected,
  label,
  onValueChange,
  value,
  disabled,
}: {
  options: {
    label: string;
    icon: React.ReactNode;
    value: string;
    disabled?: boolean;
  }[];
  label: string;
  type: 'single' | 'multiple';
  disableUnselected?: boolean;
  disabled?: boolean;
} & (
  | {
      propKey: string;
      value?: undefined;
      onValueChange?: undefined;
    }
  | {
      propKey?: undefined;
      value: string[] | string;
      onValueChange: (value: string | string[]) => void;
    }
)) => {
  const {
    actions: { setProp },
    propValue,
  } = useNode((node) => {
    if (!propKey) return;

    const value = get(node.data.props, propKey);

    return {
      propValue: value,
    };
  });

  const id = useId();
  const labelId = `${id}-label`;

  return (
    <div className="flex flex-col">
      <InputLabel id={labelId} htmlFor={id}>
        {label}
      </InputLabel>
      <ToggleGroup.Root
        aria-labelledby={labelId}
        type={type}
        disabled={disabled}
        className="inline-flex w-fit space-x-px rounded border border-solid border-[#EAECF4]"
        onValueChange={
          propKey
            ? (value: string | string[]) => {
                if (disableUnselected && value.length === 0) {
                  return;
                }

                if (!propKey) {
                  console.error('propKey is undefined');
                  return;
                }
                setProp((props: Record<string, any>) => {
                  set(props, propKey, value);
                  set(props, propKey, value);
                });
              }
            : onValueChange
        }
        value={propKey ? propValue : value}
      >
        {options.map((o) => (
          <Tooltip key={o.value} title={o.label}>
            <span>
              <ToggleGroup.Item
                key={o.value}
                value={o.value}
                disabled={o.disabled}
                className="flex items-center bg-white px-1.5 py-2 text-text-primary outline-none first:rounded-l last:rounded-r focus:ring-1 focus:ring-primary-main data-[disabled]:bg-[#EAECF4] data-[state=on]:bg-primary-main data-[disabled]:text-text-primary data-[state=on]:text-white"
              >
                {o.icon}
              </ToggleGroup.Item>
            </span>
          </Tooltip>
        ))}
      </ToggleGroup.Root>
    </div>
  );
};
