import Link from 'next/link';
import useWishlist from '@/hooks/queries/customer/useWishlist';
import routes from '@/constants/routes';
import { Heart } from '@phosphor-icons/react/dist/ssr';
import { usePathname } from 'next/navigation';
import NavIconBtn from './NavIconBtn';

interface NavWishBtnProps {
  variant?: 'default' | 'mobile';
}

const NavWishBtn = ({ variant = 'default' }: NavWishBtnProps) => {
  const pathname = usePathname();
  const { wishlistArray } = useWishlist();
  const isInWishlist = pathname === routes.WISHLIST.INDEX;

  const isMobile = variant === 'mobile';

  return (
    <Link href={routes.WISHLIST.INDEX} legacyBehavior passHref>
      <NavIconBtn
        aria-label={'Go To Wishlist'}
        count={wishlistArray?.length ?? 0}
        color={isInWishlist || isMobile ? 'primary' : 'default'}
        icon={<Heart size={24} weight={isInWishlist ? 'fill' : 'regular'} />}
      />
    </Link>
  );
};

export default NavWishBtn;
