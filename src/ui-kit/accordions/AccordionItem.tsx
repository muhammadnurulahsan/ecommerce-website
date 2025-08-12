'use client';
import { forwardRef } from 'react';
import { Item } from '@radix-ui/react-accordion';
import styles from './Accordion.module.css';
import { cx } from 'cva';

export const AccordionItem = forwardRef<
  React.ElementRef<typeof Item>,
  React.ComponentPropsWithoutRef<typeof Item>
>(function AccordionItem({ className, ...props }, ref) {
  return <Item ref={ref} className={cx(styles.item, className)} {...props} />;
});
