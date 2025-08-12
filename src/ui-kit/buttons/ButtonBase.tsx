import { forwardRef } from 'react';
import styles from './ButtonBase.module.css';
import { Slot } from '@radix-ui/react-slot';

export interface ButtonBaseProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  href?: string;
  asChild?: boolean;
}

export const ButtonBase = forwardRef<HTMLButtonElement, ButtonBaseProps>(
  function ButtonBase(
    { style, asChild, disabled, className, children, ...props },
    ref,
  ) {
    let Component = asChild ? Slot : 'button';

    if (props?.href && !asChild) {
      Component = 'a';
    }

    return (
      <Component
        ref={ref}
        className={`${styles.base} ${className ? className : ''}`}
        aria-disabled={disabled}
        tabIndex={disabled ? -1 : 0}
        type={props?.href ? undefined : 'button'} // type button is to avoid submitting forms
        style={style}
        {...props}
      >
        {children}
      </Component>
    );
  },
);
