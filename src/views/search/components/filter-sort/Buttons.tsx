import { ComponentPropsWithoutRef } from 'react';
import { OutlinedButton } from '@/ui-kit/buttons';

export const StyledButton = (
  props: ComponentPropsWithoutRef<typeof OutlinedButton>,
) => {
  return (
    <OutlinedButton
      color="inherit"
      className="flex flex-1 gap-2 border-grey-main text-base text-text-primary md:flex-none"
      {...props}
    />
  );
};
