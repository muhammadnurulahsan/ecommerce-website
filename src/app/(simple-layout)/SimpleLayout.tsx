import { CustomContainer } from '@/ui-kit/containers';
import Logo from '@/assets/icons/Logo';
import Link from 'next/link';
import { ReactNode } from 'react';

const SimpleLayout = ({ children }: { children: ReactNode }) => {
  return (
    <>
      <CustomContainer>
        <nav className="flex items-center justify-between pb-10 pt-10">
          <Link href="/" aria-label="Go Home">
            <Logo variant="original" height={24} width={144} />
          </Link>
        </nav>
      </CustomContainer>
      <main>{children}</main>
    </>
  );
};

export default SimpleLayout;
