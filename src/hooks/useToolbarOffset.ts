import { useIsMobile } from './useMediaQuery';

export const useToolbarOffset = (numberOfToolbarItems = 1) => {
  const isMobile = useIsMobile();
  const offset = isMobile ? 56 : 64; // 48 is the height of the mobile toolbar, 64 is the height of the desktop toolbar

  return offset * numberOfToolbarItems;
};
