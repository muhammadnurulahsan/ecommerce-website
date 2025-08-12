import dynamic from 'next/dynamic';
import Link from 'next/link';
import { useState, memo, useMemo } from 'react';
import { Drawer } from '@mui/material';
import routes from '@/constants/routes';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import { useNavCategories } from '@/hooks/queries/useCategories';
import SubcategoryDrawer from '../drawers/SubcategoryDrawer';
import { Category } from '@/types/categories';
import useProfile from '@/hooks/queries/useProfile';
import { useNavigationEvent } from '@/hooks/useNavigationEvent';
import CurrencySelector from '../currencySelector/CurrencySelector';
import NavIconBtn from './NavIconBtn';
import {
  UserCircle,
  CaretRight,
  UserCirclePlus,
  ChatCircle,
  ArrowCounterClockwise,
  UserPlus,
  ClipboardText,
  Percent,
  List as ListIcon,
  X,
} from '@phosphor-icons/react/dist/ssr';
import { FlameIcon } from '@/assets/icons/FlameIcon';
import { Divider } from '@/ui-kit/divider';
import { Typography } from '@/ui-kit/typography';
// import { IconLoader } from '@/ui-kit/adornments';

// const MagnifyingGlass = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/MagnifyingGlass').then(
//       (m) => m.MagnifyingGlass,
//     ),
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const CaretRight = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/CaretRight').then(
//       (m) => m.CaretRight,
//     ),
//   {
//     loading: () => <IconLoader size={16} />,
//   },
// );
// const ArrowCounterClockwise = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ArrowCounterClockwise').then(
//       (m) => m.ArrowCounterClockwise,
//     ),
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const UserPlus = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/UserPlus').then((m) => m.UserPlus),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const Percent = dynamic(
//   () => import('@phosphor-icons/react/dist/ssr/Percent').then((m) => m.Percent),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const ChatCircle = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ChatCircle').then(
//       (m) => m.ChatCircle,
//     ),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const ListIcon = dynamic(
//   () => import('@phosphor-icons/react/dist/ssr/List').then((m) => m.List),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const UserCirclePlus = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/UserCirclePlus').then(
//       (m) => m.UserCirclePlus,
//     ),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const UserCircle = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/UserCircle').then(
//       (m) => m.UserCircle,
//     ),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
// const ClipboardText = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ClipboardText').then(
//       (m) => m.ClipboardText,
//     ),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
//
// const FlameIcon = dynamic(
//   () => import('@/assets/icons/FlameIcon').then((m) => m.FlameIcon),
//
//   {
//     loading: () => <IconLoader size={24} />,
//   },
// );
//
const SupportRequestModal = dynamic(
  () => import('@/components/modals/SupportRequestModal'),
);

const DrawerList = memo(() => {
  const { profile } = useProfile();
  const [isSupportModal, setIsSupportModal] = useState(false);
  const MENU_LINKS_WITH_ICON: {
    text: string;
    href?: string;
    onClick?: () => void;
    icon: JSX.Element;
  }[] = useMemo(
    () => [
      {
        text: profile ? 'Go to Dashboard' : 'Join',

        ...(profile
          ? {
              href: routes.DASHBOARD.INDEX,
              icon: <UserCircle size={24} color="#5F59FF" weight="light" />,
            }
          : {
              onClick: () => useAuthModalStore.getState().open('register'),
              icon: <UserCirclePlus size={24} color="#5F59FF" weight="light" />,
            }),
      },
      {
        text: 'Sale',
        href: routes.SEARCH.INDEX({ with_discount: true }),
        icon: <FlameIcon />,
      },
      {
        text: 'Recently Viewed Items',
        icon: <ArrowCounterClockwise size={24} color="#5F59FF" weight="fill" />,
        href: routes.RECENTLY_VIEWED.INDEX,
      },
      {
        text: 'Blog',
        icon: <ClipboardText size={24} color="#5F59FF" weight="light" />,
        href: routes.BLOG.INDEX,
      },

      {
        text: 'Become a Seller',
        icon: <UserPlus size={24} color="#5F59FF" weight="light" />,
        href: routes.SELL.INDEX,
      },
      {
        text: 'Promotions',
        icon: <Percent size={24} color="#5F59FF" weight="light" />,
      },
      {
        text: 'Help',
        icon: <ChatCircle size={24} color="#5F59FF" weight="light" />,
        onClick: () => {
          if (!profile) {
            useAuthModalStore.getState().open('login');
            return;
          }
          setIsSupportModal(true);
        },
      },
    ],
    [profile, setIsSupportModal],
  );

  const [selectedCategoryId, setSelectedCategoryId] = useState<
    Category['id'] | null
  >(null);
  const { treeCategories: categories = [] } = useNavCategories();

  const selectedCategory = useMemo(
    () =>
      selectedCategoryId
        ? categories?.find((category) => category.id === selectedCategoryId)
        : undefined,
    [categories, selectedCategoryId],
  );

  useNavigationEvent(() => {
    setSelectedCategoryId(null);
  });

  return (
    <>
      {Boolean(categories?.length) && (
        <SubcategoryDrawer
          isOpen={selectedCategoryId !== null}
          subcategories={selectedCategory?.children || []}
          onClose={() => setSelectedCategoryId(null)}
        />
      )}
      <SupportRequestModal
        open={isSupportModal}
        onClose={() => setIsSupportModal(false)}
      />
      <ul className="m-0 list-none p-0">
        {categories.map((category) => (
          <li key={category.name} className="list-none">
            <div
              onClick={() => setSelectedCategoryId(category.id)}
              className="flex w-full items-center justify-between px-4 py-3.5"
              role="button"
            >
              <Typography>{category.name}</Typography>
              <Typography component="span">
                <CaretRight size={16} color="#96A2C1" weight="light" />
              </Typography>
            </div>
          </li>
        ))}
        <Divider className="my-4" variant="middle" />

        {MENU_LINKS_WITH_ICON.map((text) => (
          <li key={text.text} className="list-none">
            <Link
              onClick={() => text?.onClick?.()}
              href={text?.href || '#'}
              className="flex w-full items-center px-4 py-3.5 text-text-primary no-underline"
            >
              <Typography component="span" className="mr-2.5">
                {text.icon}
              </Typography>
              <Typography>{text.text}</Typography>
            </Link>
          </li>
        ))}
      </ul>
    </>
  );
});

DrawerList.displayName = 'DrawerList';

const NavDrawerBtn = ({
  open,
  toogleDrawer,
}: {
  open: boolean;
  toogleDrawer: () => void;
}) => {
  return (
    <>
      <NavIconBtn
        color="primary"
        onClick={toogleDrawer}
        icon={
          open ? (
            <X
              size={24}
              aria-label="Close drawer"
              weight="bold"
              className="text-text-primary"
            />
          ) : (
            <ListIcon size={24} aria-label="Open drawer" weight="bold" />
          )
        }
      />
      <Drawer
        sx={{
          '& .MuiPaper-root ': {
            width: '100%',
          },
        }}
        elevation={0}
        anchor="left"
        open={open}
        onClose={toogleDrawer}
        hideBackdrop
      >
        <div className="toolbar" />
        <DrawerList />
        <div className="mb-4">
          <CurrencySelector variant="mobile" />
        </div>
      </Drawer>
    </>
  );
};

export default NavDrawerBtn;
