import { ElementType, HTMLAttributes, ReactNode, forwardRef } from 'react';
import styles from './Typography.module.css';
import { Slot } from '@radix-ui/react-slot';
import { VariantProps, cva } from 'cva';

const typographyVariants = cva('', {
  variants: {
    variant: {
      body: styles.typography,
      inherit: styles.inherit,
    },
    noWrap: {
      true: styles.noWrap,
    },
  },
  defaultVariants: {
    variant: 'body',
  },
});

export interface TypographyProps
  extends HTMLAttributes<HTMLElement>,
    VariantProps<typeof typographyVariants> {
  component?: ElementType;
  children?: ReactNode;
  asChild?: boolean;
}

export const Typography = forwardRef<HTMLElement, TypographyProps>(
  function Typography(
    {
      component = 'p',
      children,
      className,
      variant,
      asChild,
      noWrap,
      ...props
    },
    ref,
  ) {
    const Component = asChild ? Slot : component;
    return (
      <Component
        ref={ref}
        className={typographyVariants({
          className,
          variant,
          noWrap,
        })}
        {...props}
      >
        {children}
      </Component>
    );
  },
);
