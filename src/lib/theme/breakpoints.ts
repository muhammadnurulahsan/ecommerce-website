import type { ThemeOptions } from '@mui/material';

export const breakpoints: {
  values: Required<Required<ThemeOptions>['breakpoints']>['values'];
} = {
  values: {
    xs: 0,
    sm: 600,
    md: 900,
    lg: 1200,
    xl: 1400,
  },
};
