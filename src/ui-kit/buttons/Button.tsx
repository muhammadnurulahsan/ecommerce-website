'use client';
import { ReactNode, forwardRef } from 'react';
import { Loader } from '../adornments/Loader';
import { VariantProps, cva } from 'cva';
import { Slottable } from '@radix-ui/react-slot';
import styles from './Button.module.css';
import { ButtonBaseProps, ButtonBase } from './ButtonBase';

const buttonVariants = cva(styles.base, {
  variants: {
    variant: {
      contained: styles.contained,
      outlined: styles.outlined,
      text: styles.text,
    },
    color: {
      primary: styles.primary,
      success: styles.success,
      error: styles.error,
      inherit: styles.inherit,
    },
    size: {
      medium: styles.sizeMedium,
      large: styles.sizeLarge,
    },
    fullWidth: {
      true: styles.fullWidth,
    },
    uppercase: {
      true: styles.upperCase,
    },
  },
  compoundVariants: [
    {
      variant: 'contained',
      color: 'primary',
      className: styles.containedPrimary,
    },
    {
      variant: 'contained',
      color: 'error',
      className: styles.containedError,
    },
    {
      variant: 'contained',
      color: 'success',
      className: styles.containedSuccess,
    },
    {
      variant: 'outlined',
      color: 'primary',
      className: styles.outlinedPrimary,
    },
    {
      variant: 'outlined',
      color: 'error',
      className: styles.outlinedError,
    },
    {
      variant: 'outlined',
      color: 'success',
      className: styles.outlinedSuccess,
    },
    {
      variant: 'text',
      color: 'primary',
      className: styles.textPrimary,
    },
    {
      variant: 'text',
      color: 'error',
      className: styles.textError,
    },
    {
      variant: 'text',
      color: 'success',
      className: styles.textSuccess,
    },
  ],
  defaultVariants: {
    color: 'primary',
    variant: 'text',
    size: 'medium',
  },
});

export type ButtonType = ButtonBaseProps &
  VariantProps<typeof buttonVariants> & {
    startIcon?: ReactNode;
    endIcon?: ReactNode;
    loading?: boolean;
  };

export const Button = forwardRef<HTMLButtonElement, ButtonType>(
  (
    {
      startIcon,
      endIcon,
      loading,
      className,
      fullWidth,
      variant,
      size,
      color,
      children,
      uppercase,
      style,
      disabled,
      ...props
    },
    ref,
  ): React.ReactElement | null => {
    const renderIcon = () => {
      if (!startIcon && !loading) return null;

      return (
        <span className="flex items-center">
          {loading ? <Loader /> : startIcon}
        </span>
      );
    };

    return (
      <ButtonBase
        ref={ref}
        className={buttonVariants({
          variant,
          className,
          size,
          color,
          fullWidth,
          uppercase,
        })}
        disabled={disabled || loading}
        style={style}
        {...props}
      >
        {renderIcon()}
        <Slottable>{children}</Slottable>
        {endIcon && <span className="flex items-center">{endIcon}</span>}
      </ButtonBase>
    );
  },
);

Button.displayName = 'Button';
