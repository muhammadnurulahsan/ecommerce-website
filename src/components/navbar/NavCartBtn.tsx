import Link from 'next/link';
import { HandbagSimple } from '@phosphor-icons/react/dist/ssr';
import useCart from '@/hooks/queries/customer/useCart';
import routes from '@/constants/routes';
import { usePathname } from 'next/navigation';
import NavIconBtn from './NavIconBtn';

interface NavCartBtnProps {
  variant?: 'default' | 'mobile';
}

const NavCartBtn = ({ variant = 'default' }: NavCartBtnProps) => {
  const pathname = usePathname();
  const { cartArray } = useCart();

  const isInCart = pathname === routes.CART.INDEX;
  const isMobile = variant === 'mobile';

  return (
    <Link href={routes.CART.INDEX} legacyBehavior passHref>
      <NavIconBtn
        aria-label="Cart"
        icon={
          <HandbagSimple size={24} weight={isInCart ? 'fill' : 'regular'} />
        }
        color={isInCart || isMobile ? 'primary' : 'default'}
        count={cartArray?.length || 0}
      />
    </Link>
  );
};

export default NavCartBtn;
