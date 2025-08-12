import useMenu from '@/hooks/useMenu';

import { CellContext } from '@tanstack/react-table';
import {
  ReactElement,
  ComponentProps,
  JSXElementConstructor,
  MouseEvent,
} from 'react';
import { MenuItem, Menu } from '../menu';
import { cx } from 'cva';
import { DotsThreeOutline } from '@phosphor-icons/react/dist/ssr';
import { ButtonBase, IconButton } from '../buttons';

export const DataGridRowActions = <T,>({
  actions,
  className = '',
  column,
}: CellContext<T, unknown> & {
  actions: ReactElement<
    ComponentProps<typeof DataGridRowAction>,
    string | JSXElementConstructor<unknown>
  >[];
  className?: string;
}) => {
  const { buttonAria, menuAria, handleClose, open, handleClick, anchorEl } =
    useMenu();

  const rowActionsInMenu: typeof actions = [];
  const rowActionsInRow: typeof actions = [];

  for (const a of actions) {
    const type = a.type as typeof DataGridRowAction;
    if (
      // without type.name it won't work when making dev changes
      Boolean(
        type === DataGridRowAction || type?.name === DataGridRowAction.name,
      ) &&
      a.props.showInMenu
    ) {
      rowActionsInMenu.push(a);
    } else {
      rowActionsInRow.push(a);
    }
  }
  const align = column.columnDef.meta?.align || 'left';

  return (
    <div
      className={cx([
        `flex flex-1 items-center gap-2`,
        [
          align === 'right' && 'md:justify-end',
          align === 'center' && 'md:justify-center',
          align === 'left' && 'md:justify-start',
        ],
        className,
      ])}
    >
      {rowActionsInRow.map((a) => a)}
      {!!rowActionsInMenu.length && (
        <>
          <IconButton
            aria-label="Open Menu"
            onClick={(e) => {
              e.stopPropagation();
              e.preventDefault();
              handleClick(e);
            }}
            className={`p-0 text-grey-dark`}
            {...buttonAria}
          >
            <DotsThreeOutline size={18} weight="fill" />
          </IconButton>
          <Menu
            usePopper
            role={undefined}
            open={open}
            anchorEl={anchorEl}
            {...menuAria}
            onClose={handleClose}
            slotProps={{
              paper: {
                className: 'w-auto py-2 px-0',
              },
            }}
            placement="bottom-end"
          >
            {rowActionsInMenu.map((a) => a)}
          </Menu>
        </>
      )}
    </div>
  );
};

const DataGridRowAction = ({
  label,
  icon: Icon,
  onClick,
  showInMenu,
  inlineVariant = 'icon',
  ...props
}: {
  label: string;
  icon?: ReactElement;
  showInMenu?: boolean;
  onClick?: () => void;
  disabled?: boolean;
  inlineVariant?: 'button' | 'icon';
}) => {
  const myOnClick = (e: MouseEvent) => {
    e.stopPropagation();
    onClick?.();
  };

  if (showInMenu) {
    return (
      <MenuItem
        className="gap-2 px-4 py-1.5 text-sm"
        onClick={myOnClick}
        {...props}
      >
        {Icon}
        {label}
      </MenuItem>
    );
  }

  if (inlineVariant === 'icon') {
    return (
      <IconButton
        className="text-grey-dark"
        aria-label={label}
        onClick={myOnClick}
        {...props}
      >
        {Icon}
      </IconButton>
    );
  }

  if (inlineVariant === 'button') {
    return (
      <ButtonBase
        className="flex items-center gap-1 text-sm/none font-medium text-text-primary"
        onClick={myOnClick}
        {...props}
      >
        {Icon}
        <span>{label}</span>
      </ButtonBase>
    );
  }

  return null;
};

DataGridRowActions.Action = DataGridRowAction;
