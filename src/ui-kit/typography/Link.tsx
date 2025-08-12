import { Typography, TypographyProps } from './Typography';
import styles from './Link.module.css';
import { cva } from 'cva';
import type { VariantProps } from 'cva';
import { forwardRef } from 'react';

const link = cva(styles.link, {
  variants: {
    underline: {
      hover: styles.underlineHover,
      always: styles.underlineAlways,
      none: styles.underlineNone,
    },
  },
});

export interface LinkProps extends TypographyProps, VariantProps<typeof link> {
  href?: string;
}

export const Link = forwardRef<HTMLAnchorElement, LinkProps>(function Link(
  { href, underline = 'always', className, children, ...props },
  ref,
) {
  return (
    <Typography
      variant="inherit"
      className={link({
        underline,
        className,
      })}
      asChild
      ref={ref}
      {...props}
    >
      <a href={href}>{children}</a>
    </Typography>
  );
});
