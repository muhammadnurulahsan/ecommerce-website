import { CustomContainer } from '@/ui-kit/containers';
import routes from '@/constants/routes';
import NavUserBtn from './NavUserBtn';
import NavWishBtn from './NavWishBtn';
import NavCartBtn from './NavCartBtn';
import Logo from '@/assets/icons/Logo';
import NavMobileSearch from './NavMobileSearch';
import NavDrawerBtn from './NavDrawerBtn';
import { memo, useRef, useState } from 'react';
import { useWindowScroll } from '@/hooks/useWindowScroll';
import { usePrevious } from '@/hooks/usePrevious';
import { cx } from 'cva';
import { usePathname } from 'next/navigation';

const Top = () => {
  const [openDrawer, setOpenDrawer] = useState(false);

  return (
    <CustomContainer className="toolbar overflow-hidden bg-grey-light">
      <div className="flex h-full w-full items-center justify-between py-4">
        <a
          href={routes.INDEX}
          aria-label="Go Home"
          className="flex items-center"
        >
          <Logo variant="only-icon-mobile" />
        </a>
        <div className="flex items-center gap-6">
          <div
            className={
              'flex items-center gap-6 transition-transform duration-300 ease-in-out'
            }
            style={{
              transform: openDrawer ? `translateX(800px)` : undefined,
            }}
          >
            <NavUserBtn variant="mobile" />
            <NavWishBtn variant="mobile" />
            <NavCartBtn variant="mobile" />
          </div>
          <NavDrawerBtn
            open={openDrawer}
            toogleDrawer={() => setOpenDrawer((prev) => !prev)}
          />
        </div>
      </div>
    </CustomContainer>
  );
};

const Bottom = () => {
  return <NavMobileSearch />;
};

const MemoTop = memo(Top);
const MemoBottom = memo(Bottom);

const MobileHeader = (): JSX.Element => {
  const topRef = useRef<HTMLDivElement | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);
  const [{ y }] = useWindowScroll();
  const prevY = usePrevious(y);

  const pathname = usePathname();
  return (
    <>
      {/* We can't use header to put everything as sticky because we want to hide the search bar when showing the drawer 
          and we can't put everything inside a div or header because it won't be sticky anymore 
      */}
      <header
        className={cx(
          'sticky left-auto right-0 top-0 z-[1201] w-full bg-white transition-[top] duration-500 ease-in-out',
        )}
        style={
          pathname.startsWith(routes.DASHBOARD.INDEX) ||
          pathname.startsWith(routes.SELLER_DASHBOARD.INDEX)
            ? undefined
            : {
                top:
                  y && prevY && y > prevY
                    ? `-${topRef.current?.clientHeight ?? 0}px`
                    : '0px',
              }
        }
        ref={topRef}
      >
        <MemoTop />
      </header>
      {pathname.startsWith(routes.DASHBOARD.INDEX) ||
      pathname.startsWith(routes.SELLER_DASHBOARD.INDEX) ? null : (
        <CustomContainer
          ref={bottomRef}
          className={cx(
            'sticky left-auto right-0 top-0 z-10 bg-white py-4 transition-[top] duration-500 ease-in-out',
          )}
          style={{
            top:
              y && prevY && y > prevY
                ? `-${
                    (bottomRef.current?.clientHeight ?? 0) +
                    (topRef.current?.clientHeight ?? 0)
                  }px`
                : `${topRef.current?.clientHeight ?? 0}px`,
          }}
        >
          <MemoBottom />
        </CustomContainer>
      )}
    </>
  );
};

export default MobileHeader;
