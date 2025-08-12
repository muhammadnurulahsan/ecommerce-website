import { VariantProps, cva } from 'cva';
import { forwardRef } from 'react';
import styles from './IconButton.module.css';
import { Slot } from '@radix-ui/react-slot';

const iconButtonVariants = cva(styles.base, {
  variants: {
    color: {
      default: styles.default,
      primary: styles.primary,
      success: styles.success,
      error: styles.error,
      inherit: styles.inherit,
    },
    size: {
      small: styles.sizeSmall,
      medium: styles.sizeMedium,
      large: styles.sizeLarge,
    },
  },
  defaultVariants: {
    color: 'default',
    size: 'medium',
  },
});

export interface IconButtonProps
  extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, 'color'>,
    VariantProps<typeof iconButtonVariants> {
  href?: string;
  asChild?: boolean;
}

export const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(
  function IconButton({ size, className, color, asChild, ...props }, ref) {
    let Component = asChild ? Slot : 'button';

    if (props?.href && !asChild) {
      Component = 'a';
    }

    return (
      <Component
        className={iconButtonVariants({
          size,
          color,
          className,
        })}
        ref={ref}
        aria-disabled={props.disabled}
        tabIndex={props?.disabled ? -1 : 0}
        type="button"
        {...props}
      />
    );
  },
);
