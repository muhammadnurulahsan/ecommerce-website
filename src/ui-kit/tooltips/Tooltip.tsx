/* eslint-disable @typescript-eslint/no-explicit-any */
import { sameWidthPopperModifer } from '@/utils/popperModifiers';
import MuiTooltip, {
  TooltipProps as MuiTooltipProps,
} from '@mui/material/Tooltip';

export type TooltipProps = MuiTooltipProps & {
  sameWidth?: boolean;
  disableFlip?: boolean;
};

export const Tooltip = ({
  sameWidth,
  PopperProps,
  disableFlip,
  ...props
}: TooltipProps) => {
  return (
    <MuiTooltip
      {...props}
      PopperProps={{
        ...PopperProps,
        modifiers: [
          sameWidth ? sameWidthPopperModifer : {},
          disableFlip
            ? {
                name: 'flip',
                enabled: false,
              }
            : {},

          ...(PopperProps?.modifiers || []),
        ],
      }}
    />
  );
};
