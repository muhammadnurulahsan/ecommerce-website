import { Theme, useMediaQuery } from '@mui/material';

export { default } from '@mui/material/useMediaQuery';

export const useIsMobile = () =>
  useMediaQuery((theme: Theme) => theme.breakpoints.down('md'));
