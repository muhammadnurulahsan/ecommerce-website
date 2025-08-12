import {
  AccordionItem,
  AccordionDetails,
  AccordionSummary,
} from '@/ui-kit/accordions';
import { useNode } from '@craftjs/core';
import { Typography } from '@mui/material';
import { cx } from 'cva';
import { ReactNode } from 'react';
import { get } from '@/utils/specific/get';

export const ToolbarSection = <T extends string>({
  value,
  title,
  children,
  props,
  getSummary,
}: {
  title: string;
  value: string;
  children: ReactNode;
  props: Record<T, string> | null;
  getSummary: (props: Record<T, unknown> | null) => ReactNode;
}) => {
  const { nodeProps } = useNode((node) => ({
    nodeProps:
      props &&
      Object.keys(props).reduce(
        (res, key) => {
          res[key as T] = get(node.data.props, props[key as T], null);
          return res;
        },
        {} as Record<T, unknown>,
      ),
  }));

  return (
    <AccordionItem value={value}>
      <AccordionSummary
        className="flex justify-between border-b border-solid border-[#EAECF4] px-4 font-semibold"
        disableExpandIcon
        sticky
      >
        {title}
        {getSummary && (
          <Typography className="text-text-secondary">
            {getSummary(nodeProps)}
          </Typography>
        )}
      </AccordionSummary>
      <AccordionDetails>
        <div className="p-2 px-4">
          <div className="grid grid-cols-2 gap-4">{children}</div>
        </div>
      </AccordionDetails>
    </AccordionItem>
  );
};

export const ToolbarSectionItem = ({
  children,
  fullWidth,
}: {
  children: ReactNode;
  fullWidth?: boolean;
}) => {
  return (
    <div className={cx(fullWidth ? 'col-span-2' : 'col-span-1')}>
      {children}
    </div>
  );
};
