/* eslint-disable @typescript-eslint/no-explicit-any */
import { showErrorSnackbar } from '@/hooks/stores/useGlobalSnackbar';
import { ContainedButton, OutlinedButton } from '@/ui-kit/buttons';
import { ModalContainer, ModalCardContainer } from '@/ui-kit/containers';
import {
  FormControl,
  FormLabel,
  FormControlLabel,
  Checkbox,
  Typography,
  FormHelperText,
  Grid,
  Stack,
  Radio,
  RadioGroup,
} from '@mui/material';
import { Control, Controller, UseFormReturn, useWatch } from 'react-hook-form';
import { ControlledAutocomplete } from '../hookForm/ControlledAutocomplete';
import ControlledCountrySelector from '../hookForm/ControlledCountrySelector';
import ControlledFormInput from '../hookForm/ControlledFormInput';
import { ShippingProfileFormValues } from '@/types/shippingProfiles';
import { getConfirmedAreas } from './utils';
import { Country } from '@/types/countries';
import { useSellerCurrency } from '@/hooks/queries/useProfile';
import { useMemo } from 'react';
import { getCurrencySymbol } from '@/utils/currency';
import { FormInput } from '@/ui-kit/inputs';

interface AssignShippingCountriesModalProps {
  prefix?: string;
  areas: ShippingProfileFormValues['areas'];
  open: boolean;
  onClose: () => void;
  methods: Pick<
    UseFormReturn<any>,
    'control' | 'setValue' | 'getValues' | 'trigger'
  >;
}

const CountrySelection = ({
  modalPath,
  control,
}: {
  modalPath: string;
  control: Control<any>;
}) => {
  const everyWhere = useWatch({
    name: `${modalPath}.everyWhere`,
    control,
  });

  return (
    <div>
      <ControlledCountrySelector
        name={`${modalPath}.countryIds`}
        control={control}
        multiple
        label="Countries"
        placeholder="Select countries"
        disabled={everyWhere}
        loadingOnOpen={false}
        showSelectionUnderInput
        helperText={
          everyWhere &&
          'This will be omitted because your marked "Rest of the world"'
        }
      />
    </div>
  );
};

const AssignShippingCountriesModal = ({
  prefix = '',
  open,
  onClose,
  areas,
  methods: { control, setValue, getValues, trigger },
}: AssignShippingCountriesModalProps) => {
  const currency = useSellerCurrency();

  const currencySymbol = useMemo(() => {
    return getCurrencySymbol({ currency });
  }, [currency]);

  const modalPath = `${prefix}areas.${
    areas.length !== 0 ? areas.length - 1 : 0
  }`;

  const handleClose = () => {
    // Clean form when close if it's not confirmed
    if (areas?.[areas.length - 1]?.confirmed === false) {
      setValue(`shippingProfile.areas`, areas.slice(0, -1));
    }

    onClose();
  };

  return (
    <ModalContainer open={open} onClose={handleClose}>
      <ModalCardContainer
        title="Assign Country"
        minWidth="auto"
        titleSx={{
          textAlign: {
            xs: 'left',
            sm: 'center',
          },
        }}
      >
        <div className="mt-6 flex flex-col gap-6">
          <CountrySelection control={control} modalPath={modalPath} />
          <Controller
            name={`${modalPath}.everyWhere`}
            control={control}
            render={({ field, fieldState: { error } }) => (
              <FormControl {...field}>
                <FormLabel>Quick Pick</FormLabel>
                <FormControlLabel
                  sx={{
                    position: 'relative',
                    margin: 0,
                  }}
                  disableTypography
                  control={
                    <Checkbox
                      sx={{
                        position: 'absolute',
                        top: '16px',
                        right: '15px',
                        width: '18px',
                        height: '18px',
                        p: 0,
                      }}
                      checked={field.value}
                    />
                  }
                  label={
                    <Stack
                      sx={{
                        border: '1px solid',
                        borderColor: 'grey.400',
                        padding: '12px 31px 12px 16px',
                        width: '100%',
                      }}
                    >
                      <Typography fontWeight="bold">
                        Rest of the world.
                      </Typography>
                      <br />
                      <Typography>
                        If selected, this will add all of the available
                        countries <br />
                        that are not already selected.
                      </Typography>
                    </Stack>
                  }
                />
                {error?.message && (
                  <FormHelperText error>{error.message}</FormHelperText>
                )}
              </FormControl>
            )}
          />
          <ControlledAutocomplete
            name={`${modalPath}.carrier`}
            control={control}
            options={['UPS', 'FedEx', 'Canada Post', 'DHL']}
            freeSolo
            label="Shipping carrier"
            autoHighlight
            placeholder="Choose a carrier"
            helperText="If you don't see your carrier, add it manually"
          />
          <Controller
            control={control}
            name={`${modalPath}.price`}
            render={({ field }) => {
              return (
                <RadioGroup
                  value={
                    !field.value || Number(field.value) === 0 ? 'true' : 'false'
                  }
                  onChange={(_, value) => {
                    if (value === 'true') {
                      setValue(`${modalPath}.price`, 0);
                    } else {
                      setValue(`${modalPath}.price`, 1);
                    }
                  }}
                >
                  <div className="flex flex-col items-end gap-x-6 gap-y-2 md:flex-row">
                    <ControlledFormInput
                      name={`${modalPath}.price`}
                      type="number"
                      control={control}
                      label="Shipping price"
                      inputProps={{
                        min: 0,
                      }}
                      startAdornment={
                        <Radio
                          classes={{
                            root: 'p-0',
                          }}
                          value="false"
                        />
                      }
                      endAdornment={<div>{currencySymbol}</div>}
                    />

                    <FormInput
                      hideLabel
                      placeholder="Free"
                      disabled
                      startAdornment={
                        <Radio
                          classes={{
                            root: 'p-0',
                          }}
                          value="true"
                        />
                      }
                    />
                  </div>
                </RadioGroup>
              );
            }}
          />
          <Grid container spacing={2}>
            <Grid item xs={12} sm={6}>
              <ControlledFormInput
                name={`${modalPath}.minDays`}
                type="number"
                control={control}
                label="Min delivery days"
                inputProps={{
                  min: 0,
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6}>
              <ControlledFormInput
                name={`${modalPath}.maxDays`}
                type="number"
                control={control}
                label="Max delivery days"
                inputProps={{
                  min: 0,
                }}
              />
            </Grid>
          </Grid>
          <div className="flex flex-col justify-between gap-3 sm:flex-row sm:gap-6">
            <ContainedButton
              size="large"
              fullWidth
              onClick={async () => {
                const isValid = await trigger(`${modalPath}`);

                if (!isValid) return;

                const everyWhere = getValues(`${modalPath}.everyWhere`);
                let countryIds: number[] | undefined = getValues(
                  `${modalPath}.countryIds`,
                );

                if (!countryIds?.length) {
                  const countries = getValues(`${modalPath}.countries`);
                  countryIds = countries?.map((c: Country) => c.id);
                }

                if (!everyWhere && countryIds?.some((id) => id <= 0)) {
                  return showErrorSnackbar(
                    'Please select at least a country or mark the "Rest of the world" option',
                  );
                }

                const confirmedAreas = getConfirmedAreas(areas);

                if (everyWhere) {
                  const isOtherEverywhere = confirmedAreas.some(
                    (a) => a.everyWhere,
                  );

                  if (isOtherEverywhere) {
                    return showErrorSnackbar(
                      "Please remove the 'Rest of the world' option from another countries group",
                    );
                  }

                  // Remove the countryId because the user selected everyWhere
                  setValue(`${modalPath}.countryIds`, undefined);
                } else {
                  const hasRepeated = confirmedAreas.some(
                    (a) =>
                      a.countryIds?.some((ci) => countryIds?.includes(ci)) ||
                      a.countries?.some((c) => countryIds?.includes(c.id)),
                  );

                  if (hasRepeated) {
                    return showErrorSnackbar(
                      "You can't add the same country twice, try deleting the repeated one",
                    );
                  }
                }

                // set the confirmed so it will be shown on the table
                setValue(`${modalPath}.confirmed`, true);

                onClose();
              }}
            >
              Assign Countries
            </ContainedButton>
            <OutlinedButton size="large" fullWidth onClick={onClose}>
              Cancel
            </OutlinedButton>
          </div>
        </div>
      </ModalCardContainer>
    </ModalContainer>
  );
};

export default AssignShippingCountriesModal;
