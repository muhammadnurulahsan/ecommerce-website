import Link from 'next/link';
import NavUserBtn from './NavUserBtn';
import NavWishBtn from './NavWishBtn';
import NavbarSearch from './NavbarSearch';
import NavCartBtn from './NavCartBtn';
import Logo from '@/assets/icons/Logo';
import NavbarCategories from './NavbarCategories';
import { RefObject, memo } from 'react';

const Navbar = ({
  showBackdrop,
  hideBackdrop,
  headerRef,
}: {
  showBackdrop: () => void;
  hideBackdrop: () => void;
  headerRef: RefObject<HTMLElement>;
}) => {
  return (
    <div className="flex items-center justify-between gap-11">
      <Link href="/" aria-label="Go Home">
        <Logo variant="only-icon-desktop" />
      </Link>

      <NavbarCategories
        showBackdrop={showBackdrop}
        hideBackdrop={hideBackdrop}
        headerRef={headerRef}
      />
      <NavbarSearch showBackdrop={showBackdrop} hideBackdrop={hideBackdrop} />

      <div className="flex items-center justify-between gap-4 md:gap-10">
        <NavUserBtn showBackdrop={showBackdrop} hideBackdrop={hideBackdrop} />
        <NavWishBtn />
        <NavCartBtn />
      </div>
    </div>
  );
};

export default memo(Navbar);
