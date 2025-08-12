import { IconButton, ButtonBase } from '../buttons';
import { X } from '@phosphor-icons/react/dist/ssr';
import styles from './Chip.module.css';
import { cx } from 'cva';
import { Typography } from '../typography';
import { ButtonType } from '../buttons/Button';

export interface ChipProps extends ButtonType {
  label: string;
  onClick?: () => void;
  onDelete?: () => void;
  clickable?: boolean;
  href?: string;
  avatar?: React.ReactNode;
}

export const Chip = ({
  label,
  onDelete,
  onClick,
  className,
  clickable = false,
  href,
  avatar,
  ...props
}: ChipProps) => {
  const Component = (
    onClick || clickable || href ? ButtonBase : 'div'
  ) as typeof ButtonBase;

  return (
    <Component
      className={cx(styles.base, className)}
      href={href}
      onClick={onClick}
      {...props}
    >
      {avatar && <div>{avatar}</div>}
      <Typography noWrap className="text-xs/none font-semibold">
        {label}
      </Typography>

      {onDelete && (
        <IconButton size="small" onClick={onDelete}>
          <X size={14} className="text-text-secondary" />
        </IconButton>
      )}
    </Component>
  );
};
