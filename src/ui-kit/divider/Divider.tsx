import { VariantProps, cva } from 'cva';
import { HTMLAttributes, forwardRef } from 'react';
import styles from './Divider.module.css';

const dividerVariants = cva(styles.base, {
  variants: {
    orientation: {
      vertical: styles.vertical,
      horizontal: styles.horizontal,
    },
    light: {
      true: styles.light,
    },
    variant: {
      full: '',
      middle: '',
    },
    flexItem: {
      true: styles.flexItem,
    },
  },
  compoundVariants: [
    {
      orientation: 'vertical',
      variant: 'full',
      className: styles.verticalFull,
    },
    {
      orientation: 'horizontal',
      variant: 'full',
      className: styles.horizontalFull,
    },
    {
      orientation: 'vertical',
      variant: 'middle',
      className: styles.verticalMiddle,
    },
    {
      orientation: 'horizontal',
      variant: 'middle',
      className: styles.horizontalMiddle,
    },
  ],
  defaultVariants: {
    orientation: 'horizontal',
    variant: 'full',
  },
});

export type DividerProps = VariantProps<typeof dividerVariants> &
  HTMLAttributes<HTMLHRElement>;

export const Divider = forwardRef<HTMLHRElement, DividerProps>(function Divider(
  { orientation, className, light, variant, flexItem, ...props },
  ref,
) {
  return (
    <hr
      ref={ref}
      className={dividerVariants({
        orientation,
        className,
        light,
        variant,
        flexItem,
      })}
      {...props}
    />
  );
});
