import { ElementType, HTMLAttributes, forwardRef } from 'react';
import { cx } from 'cva';
import styles from './CustomContainer.module.css';

export type CustomContainerProps = HTMLAttributes<HTMLDivElement> & {
  disableMobilePadding?: boolean;
  disableMediumPadding?: boolean;
  disableLargePadding?: boolean;
  component?: ElementType;
};

export const CustomContainer = forwardRef<HTMLDivElement, CustomContainerProps>(
  (
    {
      disableMobilePadding,
      disableMediumPadding,
      disableLargePadding,
      className,
      component,
      ...props
    },
    ref,
  ): JSX.Element => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const Component = component ?? ('div' as any);
    return (
      <Component
        ref={ref}
        className={cx(
          styles.base,
          disableMobilePadding ? 'px-0' : 'px-4',
          disableMediumPadding ? 'md:px-0' : 'md:px-10',
          disableLargePadding ? 'lg:px-0' : 'lg:px-20',
          disableLargePadding ? 'xl:px-0' : 'xl:px-[36px]', // equal to etsy
          className,
        )}
        {...props}
      />
    );
  },
);

CustomContainer.displayName = 'CustomContainer';
