'use client';
import { Content as RadixContent } from '@radix-ui/react-accordion';
import { cx } from 'cva';
import { forwardRef } from 'react';
import styles from './Accordion.module.css';

export const AccordionDetails = forwardRef<
  React.ElementRef<typeof RadixContent>,
  React.ComponentPropsWithoutRef<typeof RadixContent> & {
    disablePadding?: boolean;
  }
>(function AccordionDetails(
  { className, children, disablePadding, ...props },
  ref,
) {
  return (
    <RadixContent
      ref={ref}
      className={cx(styles.details, className)}
      {...props}
    >
      <div className={cx(disablePadding ? '' : 'pb-4 pt-0', 'h-full')}>
        {children}
      </div>
    </RadixContent>
  );
});
