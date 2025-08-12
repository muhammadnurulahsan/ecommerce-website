import useMuiMediaQuery from '@mui/material/useMediaQuery';
import { useFrame } from 'react-frame-component';

export const useFrameMediaQuery: typeof useMuiMediaQuery = (query, options) => {
  const { window } = useFrame();
  return useMuiMediaQuery(query, {
    ...options,
    ...(window && {
      matchMedia: window?.matchMedia, // this is to support iframes
    }),
  });
};
