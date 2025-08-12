import { FormInput, FormInputProps } from '@/ui-kit/inputs';
import { MagnifyingGlass } from '@phosphor-icons/react/dist/ssr';
import { cx } from 'cva';
import { forwardRef } from 'react';

interface NavSearchInputProps extends FormInputProps {
  variant: 'mobile' | 'desktop';
}

const NavSearchInput = forwardRef<HTMLInputElement, NavSearchInputProps>(
  function NavSearchInput({ variant, InputProps, ...props }, ref) {
    return (
      <FormInput
        label="Search Products"
        placeholder="Search for a product"
        hideLabel
        InputProps={{
          ...InputProps,
          className: cx(
            `min-h-0 !rounded bg-white [&.Mui-focused_>_.MuiInputAdornment-positionStart]:text-primary-main`,
            variant === 'mobile' ? 'h-[38px]' : 'h-10',
            InputProps?.className,
          ),
        }}
        startAdornment={<MagnifyingGlass size={14} weight="bold" />}
        startAdornmentProps={{
          disablePointerEvents: true,
        }}
        ref={ref}
        {...props}
      />
    );
  },
);
export default NavSearchInput;
