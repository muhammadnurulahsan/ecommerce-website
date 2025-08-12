import { ButtonType } from '@/ui-kit/buttons/Button';
import { Button as MyButton } from '@/ui-kit/buttons';
import Text, { TextProps } from '../Text';
import { UserComponent } from '@/components/editor/types';
import ButtonSettings from './Button.settings';
import Box, { BoxStyleProps } from '../Box';

export type ButtonProps = Pick<
  ButtonType,
  'href' | 'fullWidth' | 'color' | 'size'
> & {
  variant: 'banner-white' | 'banner-black' | ButtonType['variant'];
} & Pick<TextProps, 'text'> &
  BoxStyleProps;

export const buttonDefaultProps: ButtonProps = {
  variant: 'contained',
  color: 'primary',
  text: 'Button',
  size: 'medium',
};

const Button: UserComponent<ButtonProps> = ({
  text,
  href,
  variant,
  fullWidth,
  responsiveStyles,
  ...props
}) => {
  return (
    <Box responsiveStyles={responsiveStyles}>
      <MyButton
        href={href}
        fullWidth={fullWidth}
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
        onClick={(e) => {
          e.preventDefault();
        }}
        {...props}
      >
        <Text text={text} />
      </MyButton>
    </Box>
  );
};

Button.craft = {
  props: buttonDefaultProps,
  related: {
    settings: ButtonSettings,
  },
  custom: {
    displayName: 'Button',
  },
};

export default Button;
