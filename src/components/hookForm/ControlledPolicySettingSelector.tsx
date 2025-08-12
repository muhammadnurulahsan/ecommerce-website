import { ComponentProps, useMemo } from 'react';
import { FormInput } from '@/ui-kit/inputs';
import {
  FieldValues,
  useController,
  UseControllerProps,
} from 'react-hook-form';
import { Autocomplete } from '@mui/material';
import { CaretDown } from '@phosphor-icons/react';

interface PolicySettingsType {
  name: string;
  value: number;
}

interface Props<T extends FieldValues>
  extends UseControllerProps<T>,
    Omit<ComponentProps<typeof FormInput>, 'defaultValue'> {}

type ControlledPolicySettingSelectorType = <T extends FieldValues>(
  p: Props<T>,
) => React.ReactElement<Props<T>>;

const policySettings: PolicySettingsType[] = [
  { value: 7, name: '7 Days of delivery' },
  { value: 14, name: '14 Days of delivery' },
  { value: 21, name: '21 Days of delivery' },
  { value: 30, name: '30 Days of delivery' },
];

const ControlledPolicySettingSelector: ControlledPolicySettingSelectorType = ({
  name,
  control,
  defaultValue,
  rules,
  shouldUnregister,
  ...props
}) => {
  const {
    field,
    fieldState: { error },
  } = useController({
    control,
    name,
    defaultValue,
    rules,
    shouldUnregister,
  });

  const value = useMemo(
    () =>
      policySettings.find(
        (policySetting) => policySetting.value === field.value,
      ) || null,
    [field.value],
  );

  return (
    <Autocomplete
      value={value}
      onChange={(_event, newValue) => {
        field?.onChange(newValue?.value);
      }}
      sx={{
        width: '100%',
        '& label': {
          size: '12px',
          fontWeight: '600',
          color: '#333E5C',
        },
      }}
      options={policySettings}
      autoHighlight
      getOptionLabel={(option) => option.name}
      renderInput={(params) => {
        const hasValue =
          params.inputProps['aria-expanded'] === false &&
          params.inputProps['value'];
        return (
          <FormInput
            {...field}
            {...props}
            {...params}
            ref={params.InputProps.ref}
            errorMessage={error?.message}
            sx={{
              '& .MuiAutocomplete-input:hover': {
                cursor: hasValue ? 'pointer' : 'text',
              },
              borderColor: '#96A2C1',
            }}
            endAdornment={<CaretDown size={18} color="#333E5C" />}
            endAdornmentProps={{
              disablePointerEvents: true,
            }}
          />
        );
      }}
    />
  );
};

export default ControlledPolicySettingSelector;
