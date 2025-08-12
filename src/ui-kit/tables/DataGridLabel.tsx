import { VariantProps, cva } from 'cva';
import styles from './DataGridLabel.module.css';
import { HTMLAttributes, forwardRef } from 'react';
import { Typography } from '../typography';

const dataGridLabelVariants = cva(styles.base, {
  variants: {
    color: {
      success: styles.success,
      error: styles.error,
      warning: styles.warning,
      // info: styles.info,
      default: styles.default,
    },
  },
  defaultVariants: {
    color: 'default',
  },
});

const defaultIconVariants = cva('h-1.5 w-1.5 rounded-full', {
  variants: {
    color: {
      success: 'bg-success-main',
      error: 'bg-error-main',
      warning: 'bg-warning-main',
      default: 'bg-primary-main',
    },
  },
  defaultVariants: {
    color: 'default',
  },
});

export interface DataGridLabelProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children' | 'color'>,
    VariantProps<typeof dataGridLabelVariants> {
  text: string;
  icon?: React.ReactNode;
}

const DefaultIcon = ({ color }: VariantProps<typeof defaultIconVariants>) => {
  return <span className={defaultIconVariants({ color })}></span>;
};

export const DataGridLabel = forwardRef<HTMLDivElement, DataGridLabelProps>(
  function DataGridLabel({ color, className, text, icon, ...props }, ref) {
    return (
      <div
        className={dataGridLabelVariants({ color, className })}
        ref={ref}
        {...props}
      >
        {icon ? icon : <DefaultIcon color={color} />}
        <Typography
          className="font-semibold text-text-primary"
          variant="inherit"
        >
          {text}
        </Typography>
      </div>
    );
  },
);
