import { InputLabel, RadioInput } from '@/ui-kit/inputs';
import {
  FormControl,
  FormControlProps,
  RadioGroup,
  RadioGroupProps,
  FormHelperText,
} from '@mui/material';
import { ComponentPropsWithoutRef, useId } from 'react';
import {
  FieldValues,
  UseControllerProps,
  useController,
} from 'react-hook-form';
import styles from './ControlledFormRadio.module.css';

interface Option {
  value: string | number;
  label: string;
}

type ControlledFormRadioProps<T extends FieldValues> = {
  label: string;
  hideLabel?: boolean;
  options: Option[];
  row?: boolean;
  getAfterInputContent?: (option: Option) => JSX.Element;
  getEndGroupContent?: () => JSX.Element;
  getStartGroupContent?: () => JSX.Element;
  slotProps?: {
    root?: FormControlProps;
    label?: ComponentPropsWithoutRef<typeof InputLabel>;
    radioGroup?: RadioGroupProps;
    radioInputContainer?: ComponentPropsWithoutRef<'div'>;
    radioInput?: ComponentPropsWithoutRef<typeof RadioInput>;
  };
  helperText?: string;
} & UseControllerProps<T>;

export const ControlledFormRadio = <T extends FieldValues>({
  name,
  control,
  label,
  options,
  hideLabel,
  row,
  getAfterInputContent,
  slotProps,
  getEndGroupContent,
  getStartGroupContent,
  helperText,
}: ControlledFormRadioProps<T>) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    control,
    name,
  });
  const id = useId();
  const isHelperOpen = Boolean(error?.message || helperText);

  return (
    <FormControl error={!!error?.message} {...slotProps?.root}>
      {!hideLabel && (
        <InputLabel id={id} {...slotProps?.label}>
          {label}
        </InputLabel>
      )}
      <RadioGroup
        {...field}
        {...(!hideLabel && {
          ['aria-labelledby']: id,
        })}
        row={row}
        {...slotProps?.radioGroup}
        className={`${styles.radioGroup} ${
          slotProps?.radioGroup?.className || ''
        }`}
      >
        {getStartGroupContent?.()}
        {options.map((o) => (
          <div
            key={o.value}
            {...slotProps?.radioInputContainer}
            className={`${styles.radioInputContainer} ${
              slotProps?.radioInputContainer?.className || ''
            }`}
          >
            <RadioInput
              label={o.label}
              value={o.value}
              {...slotProps?.radioInput}
            />
            {getAfterInputContent && getAfterInputContent(o)}
          </div>
        ))}
        {getEndGroupContent?.()}
      </RadioGroup>
      {isHelperOpen && (
        <FormHelperText error={!!error?.message}>
          {error?.message || helperText}
        </FormHelperText>
      )}
    </FormControl>
  );
};
