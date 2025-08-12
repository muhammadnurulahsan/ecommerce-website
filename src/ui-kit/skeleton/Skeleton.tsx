import { HTMLAttributes, forwardRef } from 'react';
import styles from './Skeleton.module.css';
import { VariantProps, cva } from 'cva';

const skeletonVariants = cva(styles.base, {
  variants: {
    variant: {
      text: styles.text,
      rounded: styles.round,
      circle: styles.circle,
      rectangular: styles.rect,
    },
  },
  defaultVariants: {
    variant: 'text',
  },
});

export interface SkeletonProps
  extends HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof skeletonVariants> {
  width?: number | string;
  height?: number | string;
}

export const Skeleton = forwardRef<HTMLSpanElement, SkeletonProps>(
  function Skeleton({ width, height, variant, className }, ref) {
    return (
      <span
        ref={ref}
        aria-live="polite"
        className={skeletonVariants({
          variant,
          className,
        })}
        style={{
          height,
          width,
        }}
      >
        &zwnj;
      </span>
    );
  },
);
