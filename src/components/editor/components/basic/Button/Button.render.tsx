'use client';
import { Button } from '@/ui-kit/buttons';
import { ButtonProps } from '.';
import { BoxRender } from '../Box/Box.render';

export const ButtonRender = ({
  text,
  responsiveStyles,
  variant,
  ...props
}: ButtonProps) => {
  return (
    <BoxRender responsiveStyles={responsiveStyles}>
      <Button
        {...(variant === 'banner-white' && {
          className:
            'border-white text-white hover:bg-white hover:text-primary hover:border-transparent hover:text-primary-main focus:ring-white',
          variant: 'outlined',
        })}
        {...(variant === 'banner-black' && {
          className:
            'border-text-primary text-text-primary hover:text-white hover:bg-text-primary hover:border-transparent focus:ring-text-primary',
          variant: 'outlined',
        })}
        {...(variant !== 'banner-white' &&
          variant !== 'banner-black' && {
            variant,
          })}
        {...props}
      >
        {text}
      </Button>
    </BoxRender>
  );
};
