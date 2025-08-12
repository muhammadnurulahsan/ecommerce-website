import { cx } from 'cva';
import styles from './MobileHeading.module.css';
interface MobileHeadingProps {
  title: string;
  endContent?: React.ReactNode;
  className?: string;
}

export const MobileHeading = ({
  title,
  endContent,
  className,
}: MobileHeadingProps) => {
  return (
    <h2 className={cx(styles.heading, className)}>
      {title}
      {endContent}
    </h2>
  );
};
