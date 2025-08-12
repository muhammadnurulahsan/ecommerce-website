import { useCallback, useEffect, useState } from 'react';
import Slide, { SlideProps } from '@mui/material/Slide';
import MuiSnackbar, {
  SnackbarProps as MuiSnackbarProps,
} from '@mui/material/Snackbar';
import { Check, X } from '@phosphor-icons/react/dist/ssr';
import { IconButton } from '../buttons/IconButton';
import { cx } from 'cva';
import { Typography } from '../typography/Typography';
import { CustomContainer } from '../containers';

const SlideUp = (props: SlideProps) => <Slide {...props} direction="up" />;

export interface SnackbarProps extends MuiSnackbarProps {
  severity?: 'error' | 'warning' | 'success';
}

const ProgressBar = ({
  severity,
  autoHideDuration,
}: Pick<Required<SnackbarProps>, 'severity' | 'autoHideDuration'>) => {
  const [startAnimation, setStartAnimation] = useState(false);

  useEffect(() => {
    setStartAnimation(true);
  }, []);

  return (
    <div className={'absolute left-0 top-0 h-1.5 w-full bg-grey-main'}>
      <div
        role="progressbar"
        className={cx(
          'h-full w-full -translate-x-full transition-transform motion-reduce:translate-x-0 motion-reduce:transition-none',
          severity === 'success' && 'bg-success-main',
          severity === 'warning' && 'bg-warning-main',
          severity === 'error' && 'bg-error-main',
        )}
        style={{
          transitionDuration: autoHideDuration ? `${autoHideDuration}ms` : '',
          transform: startAnimation ? 'translateX(0px)' : undefined,
        }}
      ></div>
    </div>
  );
};

export const Snackbar = ({
  message,
  severity = 'success',
  onClose,
  autoHideDuration = 5000,
  ...props
}: SnackbarProps) => {
  const renderLeftIcon = useCallback(() => {
    switch (severity) {
      case 'error':
        return (
          <div>
            <X size={16} className="hidden md:block" />
            <X size={8} className="md:hidden" />
          </div>
        );
      case 'success':
        return (
          <div>
            <Check size={16} className="hidden md:block" />
            <Check size={8} className="md:hidden" />
          </div>
        );

      case 'warning':
        return (
          <Typography
            component="span"
            className="flex h-2 w-2 select-none items-center justify-center text-lg md:h-4 md:w-4"
          >
            !
          </Typography>
        );
    }
  }, [severity]);

  return (
    <MuiSnackbar
      className="pointer-events-none bottom-0 left-0 right-0 w-full"
      anchorOrigin={{
        vertical: 'bottom',
        horizontal: 'right',
      }}
      TransitionComponent={SlideUp}
      onClose={onClose}
      autoHideDuration={autoHideDuration}
      {...props}
    >
      <CustomContainer className="flex justify-end">
        <div
          role="alert"
          className="pointer-events-auto w-full pb-4 text-base md:w-fit md:pb-6"
        >
          <div className="relative flex items-center justify-between gap-6 overflow-hidden rounded-lg bg-white p-4 shadow-[0px_4px_20px_0px_rgba(85,_89,_104,_0.20)]">
            <ProgressBar
              severity={severity}
              autoHideDuration={autoHideDuration}
            />
            <div className="flex items-center gap-1 md:gap-3">
              <div
                className={cx(
                  severity === 'success' && 'bg-success-main',
                  severity === 'warning' && 'bg-warning-main',
                  severity === 'error' && 'bg-error-main',
                  'flex items-center justify-center rounded-full p-1 text-white md:p-1.5',
                )}
              >
                {renderLeftIcon?.()}
              </div>
              {message && (
                <Typography className="text-xs/none font-semibold text-[#131316] md:text-base/none">
                  {message}
                </Typography>
              )}
            </div>
            <IconButton
              onClick={(e) => onClose?.(e, 'timeout')}
              aria-label="Close"
              size="small"
              className="p-0 text-grey-main"
            >
              <X size={24} className="hidden md:block" />
              <X size={18} className="md:hidden" />
            </IconButton>
          </div>
        </div>
      </CustomContainer>
    </MuiSnackbar>
  );
};
