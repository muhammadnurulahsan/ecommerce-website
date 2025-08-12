'use client';
import TopNavbar from '@/components/navbar/TopNavbar';
import MobileHeader from '@/components/navbar/MobileHeader';
import Navbar from '@/components/navbar/Navbar';
import routes from '@/constants/routes';
import { usePathname } from 'next/navigation';
import { ReactNode, useCallback, useRef, useState } from 'react';
import { useFrameMediaQuery } from '@/hooks/useFrameMediaQuery';
import { Theme } from '@mui/material';
import { Divider } from '@/ui-kit/divider';
import { CustomContainer } from '@/ui-kit/containers';
import { cx } from 'cva';

const noNavbar = [routes.SELL.INDEX];
const noPadding = [routes.INDEX, routes.EDITOR.INDEX];

const DesktopHeader = () => {
  const [showBackdrop, setShowBackdrop] = useState(false);
  const headerRef = useRef<HTMLElement | null>(null);

  const showBackdropHandler = useCallback(() => {
    setShowBackdrop(true);
  }, []);
  const hideBackdropHandler = useCallback(() => {
    setShowBackdrop(false);
  }, []);

  return (
    <>
      <header className={`z-10 hidden bg-white py-4 md:block`} ref={headerRef}>
        <CustomContainer>
          <TopNavbar />
          <Divider className="my-3" />
          <Navbar
            showBackdrop={showBackdropHandler}
            hideBackdrop={hideBackdropHandler}
            headerRef={headerRef}
          />
        </CustomContainer>
      </header>
      <div
        className={cx(
          'pointer-events-none fixed left-0 top-0 z-[1] h-full  w-full bg-text-primary transition-opacity duration-300 ease-in-out',
          showBackdrop ? 'block opacity-70' : 'opacity-0',
        )}
      ></div>
    </>
  );
};

const ClientContent = ({ children }: { children: ReactNode }) => {
  const pathname = usePathname();
  const isMobile = useFrameMediaQuery((theme: Theme) => {
    return theme.breakpoints.down('md');
  });

  return (
    <>
      {!isMobile && !noNavbar.includes(pathname) && <DesktopHeader />}
      {isMobile && !noNavbar.includes(pathname) && <MobileHeader />}
      <main
        // overflow-x-hidden is needed so the CategoriesCarousel doesn't cause overflow
        // because it's using overflow-visible
        // causing mobile devices to drag the page horizontally
        className={`md:overflow-x-hidden ${
          noNavbar.includes(pathname) || noPadding.includes(pathname)
            ? 'p-0'
            : 'p-0 pb-[60px] md:pb-24 md:pt-5'
        }`}
      >
        {children}
      </main>
    </>
  );
};

export default ClientContent;
