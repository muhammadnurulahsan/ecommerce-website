'use client';
import { CaretDown } from '@phosphor-icons/react/dist/ssr/CaretDown';
import {
  Header as RadixHeader,
  Trigger as RadixTrigger,
} from '@radix-ui/react-accordion';
import { cx } from 'cva';
import { forwardRef } from 'react';
import styles from './Accordion.module.css';
import { AccordionExpandWrapper } from './AccordionExpandWrapper';

export const AccordionSummary = forwardRef<
  React.ElementRef<typeof RadixTrigger>,
  React.ComponentPropsWithoutRef<typeof RadixTrigger> & {
    disableExpandIcon?: boolean;
    expandIcon?: React.ReactNode;
    expandPosition?: 'left' | 'right';
    expandRotation?: 'bottom-to-up' | 'right-to-down';
    heading?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
    sticky?: boolean;
    expandIconColor?: 'black' | 'primary' | 'secondary';
  }
>(function AccordionSummary(
  {
    className,
    children,
    expandIcon,
    expandIconColor = 'black',
    expandPosition = 'right',
    expandRotation = 'bottom-to-up',
    disableExpandIcon = false,
    heading = 'p',
    sticky,
    ...props
  },
  ref,
) {
  const Chevron = disableExpandIcon ? null : (
    <AccordionExpandWrapper expandIconColor={expandIconColor}>
      {expandIcon || <CaretDown size={16} weight="bold" />}
    </AccordionExpandWrapper>
  );

  const HeadingComp = heading;

  return (
    <RadixHeader
      className={cx(styles.summaryHeader, sticky && styles.summaryHeaderSticky)}
      asChild
    >
      <HeadingComp>
        <RadixTrigger
          ref={ref}
          className={cx(
            styles.summaryTrigger,
            expandPosition === 'left'
              ? styles.summaryTriggerLeftPos
              : styles.summaryTriggerRightPos,
            expandRotation === 'bottom-to-up' &&
              styles.summaryTriggerBottomToUpRotation,
            expandRotation === 'right-to-down' &&
              styles.summaryTriggerRighToBottomRotation,
            className,
          )}
          {...props}
        >
          {expandPosition === 'left' && Chevron}
          {children}
          {expandPosition === 'right' && Chevron}
        </RadixTrigger>
      </HeadingComp>
    </RadixHeader>
  );
});
