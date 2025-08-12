import styles from './Accordion.module.css';
import { cx } from 'cva';

export const AccordionExpandWrapper = ({
  expandIconColor = 'black',
  children,
}: {
  expandIconColor?: 'black' | 'primary' | 'secondary';
  children?: React.ReactNode;
  expandIcon?: React.ReactNode;
}) => (
  <div
    className={cx(
      styles.summaryExpandWrapper,
      expandIconColor === 'primary' && `text-text-primary`,
      expandIconColor === 'secondary' && `text-text-secondary`,
      expandIconColor === 'black' && `text-black`,
    )}
  >
    {children}
  </div>
);
