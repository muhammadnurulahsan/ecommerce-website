import {
  FormControl,
  Select,
  SelectProps,
  SxProps,
  Theme,
} from '@mui/material';
import { CaretDown, WarningCircle } from '@phosphor-icons/react';
import { forwardRef, useId, useState } from 'react';
import { FormHelperText, Input } from './FormInput';
import { InputLabel } from './InputLabel';
import { visuallyHidden } from '@mui/utils';

interface FormSelectProps {
  id?: string;
  errorMessage?: string;
  helperText?: string;
  disabled?: boolean;
  label?: React.ReactNode;
  children: React.ReactNode;
  sx?: SxProps<Theme>;
  SelectProps?: SelectProps;
  value?: SelectProps['value'];
  onChange?: SelectProps['onChange'];
  onBlur?: SelectProps['onBlur'];
  hideLabel?: boolean;
}

export const FormSelect = forwardRef<HTMLSelectElement, FormSelectProps>(
  (
    {
      errorMessage,
      helperText,
      disabled,
      children,
      sx,
      SelectProps,
      label,
      value,
      onChange,
      onBlur,
      hideLabel,
    },
    ref,
  ) => {
    const [open, setOpen] = useState(false);
    const id = useId();
    const inputId = `form-select-${id}`;
    const labelId = `form-select-label-${id}`;
    const helperId = `form-select-helper-${id}`;

    const isHelperOpen = Boolean(errorMessage || helperText);

    return (
      <FormControl
        sx={{
          width: '100%',
          ...sx,
        }}
        disabled={disabled}
        error={!!errorMessage}
      >
        <InputLabel
          id={labelId}
          htmlFor={inputId}
          sx={hideLabel ? visuallyHidden : {}}
        >
          {label}
        </InputLabel>
        <Select
          {...SelectProps}
          id={inputId}
          labelId={labelId}
          inputRef={ref}
          input={<Input className="pr-0" />}
          IconComponent={CaretDown}
          classes={{ select: 'py-0' }}
          open={open}
          onOpen={() => setOpen(true)}
          onClose={() => setOpen(false)}
          sx={{
            ...(open && {
              borderRadius: '10px 10px 0 0 !important',
            }),
            ...SelectProps?.sx,
          }}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
        >
          {children}
        </Select>

        {isHelperOpen && (
          <FormHelperText id={helperId} error={!!errorMessage}>
            {!!errorMessage && <WarningCircle weight="fill" />}
            {errorMessage || helperText}
          </FormHelperText>
        )}
      </FormControl>
    );
  },
);

FormSelect.displayName = 'FormSelect';
