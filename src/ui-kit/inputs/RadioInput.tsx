import React, { ReactNode } from 'react';
import { styled, SxProps, Theme } from '@mui/material/styles';
import {
  FormControlLabel,
  FormControlLabelProps,
  FormGroup,
  FormGroupProps,
  Radio,
  RadioProps,
} from '@mui/material';
import { EmptyRadioBtnIcon } from '../../assets/icons/EmptyRadioBtnIcon';
import { FilledRadioBtnIcon } from '../../assets/icons/FilledRadioBtnIcon';

const StyledFormControlLabel = styled(FormControlLabel)(() => ({
  margin: 0,
  padding: 0,
  display: 'flex',
  alignItems: 'center',
  gap: '8px',
  '& .MuiTypography-root': {
    fontFamily: 'inherit',
    fontSize: 14,
    lineHeight: 1.6,
  },
}));

const StyledRadio = styled(Radio)(({ theme }) => ({
  padding: 0,
  width: '24px',
  height: '24px',
  color: theme.palette.text.secondary,
  '&:hover': {
    transition: '0.4s',
    backgroundColor: 'transparent',
    color: theme.palette.primary.main,
  },
}));

type RadioInputProps = {
  value?: string | number;
  label?: ReactNode;
  sx?: SxProps<Theme>;
  slotProps?: {
    root?: FormGroupProps;
    formControlLabel?: Omit<FormControlLabelProps, 'control' | 'label'>;
    radio?: RadioProps;
  };
} & Pick<
  RadioProps,
  'checked' | 'onChange' | 'inputProps' | 'disabled' | 'inputRef'
>;

export const RadioInput: React.FC<RadioInputProps> = ({
  value,
  label,
  sx,
  checked,
  onChange,
  inputProps,
  disabled,
  slotProps,
  inputRef,
}): JSX.Element => (
  <FormGroup {...slotProps?.root}>
    <StyledFormControlLabel
      sx={sx}
      {...slotProps?.formControlLabel}
      control={
        <StyledRadio
          value={value}
          checked={checked}
          icon={<EmptyRadioBtnIcon />}
          checkedIcon={<FilledRadioBtnIcon />}
          onChange={onChange}
          inputProps={inputProps}
          disabled={disabled}
          inputRef={inputRef}
          {...slotProps?.radio}
        />
      }
      label={label}
    />
  </FormGroup>
);
