import {
  List,
  ListItem,
  ListItemButton,
  ListItemText,
  Link as MuiLink,
} from '@mui/material';
import { Popper } from '@/ui-kit/tooltips';
import type { Category, TreeCategory } from '@/types/categories';
import { useNavCategories } from '@/hooks/queries/useCategories';
import Link from 'next/link';
import routes from '@/constants/routes';
import { memo, useMemo, useState, useEffect } from 'react';
import usePopper from '@/hooks/usePopper';
import { useNavigationEvent } from '@/hooks/useNavigationEvent';
import useProfile from '@/hooks/queries/useProfile';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import dynamic from 'next/dynamic';
import {
  ChatCircle,
  ArrowCounterClockwise,
  UserPlus,
  ClipboardText,
  Percent,
} from '@phosphor-icons/react/dist/ssr';
import { FlameIcon } from '@/assets/icons/FlameIcon';
import { Divider } from '@/ui-kit/divider';

// const ArrowCounterClockwise = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ArrowCounterClockwise').then(
//       (m) => m.ArrowCounterClockwise,
//     ),
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );
// const UserPlus = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/UserPlus').then((m) => m.UserPlus),
//
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );
// const Percent = dynamic(
//   () => import('@phosphor-icons/react/dist/ssr/Percent').then((m) => m.Percent),
//
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );
//
// const ChatCircle = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ChatCircle').then(
//       (m) => m.ChatCircle,
//     ),
//
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );
//
// const ClipboardText = dynamic(
//   () =>
//     import('@phosphor-icons/react/dist/ssr/ClipboardText').then(
//       (m) => m.ClipboardText,
//     ),
//
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );
//
// const FlameIcon = dynamic(
//   () => import('@/assets/icons/FlameIcon').then((m) => m.FlameIcon),
//
//   {
//     loading: () => <IconLoader size={25} />,
//   },
// );

const SupportRequestModal = dynamic(
  () => import('@/components/modals/SupportRequestModal'),
);

const LISTITEM_STYLES = {
  '& .MuiTypography-root': {
    color: '#333E5C',
    fontSize: '16px',
    lineHeight: '18px',
  },
  display: 'flex',
  justifyContent: 'space-between',
  alignItems: 'center',
};
const MENUHEADING_STYLES = {
  '& .MuiTypography-root': {
    color: '#333E5C',
    fontSize: '16px',
    lineHeight: '18px',
    fontWeight: '600',
  },
};

const LISTITEM_WITH_ICON_STYLES = {
  '& .MuiTypography-root': {
    color: '#333E5C',
    fontSize: '16px',
    display: 'flex',
  },
  '& .MuiListItemText-primary': {
    marginRight: '10px',
  },
  display: 'flex',
  alignItems: 'center',
};

const LinkWithIcons = memo(() => {
  const { profile } = useProfile();
  const [openSupport, setOpenSupport] = useState(false);

  const MENU_LINKS_WITH_ICON = useMemo(
    () => [
      {
        link: 'Sale',
        url: routes.SEARCH.INDEX({ with_discount: true }),
        icon: <FlameIcon />,
      },
      {
        link: 'Recently Viewed Items',
        icon: <ArrowCounterClockwise size={25} color="#5F59FF" weight="fill" />,
        url: routes.RECENTLY_VIEWED.INDEX,
      },
      {
        link: 'Become a Seller',
        icon: <UserPlus size={25} color="#5F59FF" weight="light" />,
        url: routes.SELL.INDEX,
      },
      {
        link: 'Blog',
        icon: <ClipboardText size={25} color="#5F59FF" weight="light" />,
        url: routes.BLOG.INDEX,
      },
      {
        link: 'Promotions',
        icon: <Percent size={25} color="#5F59FF" weight="light" />,
      },
      {
        link: 'Help',
        icon: <ChatCircle size={25} color="#5F59FF" weight="light" />,
        onClick: () => {
          if (!profile) {
            useAuthModalStore.getState().open('login');
            return;
          }

          setOpenSupport(true);
        },
      },
    ],
    [profile],
  );

  return (
    <>
      <SupportRequestModal
        open={openSupport}
        onClose={() => setOpenSupport(false)}
      />
      {MENU_LINKS_WITH_ICON.map((text) => (
        <ListItem key={text.link} disablePadding>
          <ListItemButton
            component={text?.url ? Link : 'button'}
            href={text?.url ?? undefined}
            onClick={text?.onClick}
          >
            <ListItemText
              sx={LISTITEM_WITH_ICON_STYLES}
              secondary={text.link}
              primary={text.icon}
            />
          </ListItemButton>
        </ListItem>
      ))}
    </>
  );
});

LinkWithIcons.displayName = 'LinkWithIcons';

const NavCatalogBtnPopper = ({
  id: popperId,
  anchorEl,
  open: isOpenPopper,
  handleClickAway,
  handleClose,
}: Pick<
  ReturnType<typeof usePopper>,
  'anchorEl' | 'open' | 'id' | 'handleClickAway' | 'handleClose'
>) => {
  const { treeCategories = [], error } = useNavCategories();
  const [activeCatalog, setActiveCatalog] = useState<Category['id'] | null>(
    null,
  );

  const handleHover = (id: number) => {
    setActiveCatalog(id);
  };

  const catalog: TreeCategory[] = useMemo(
    () => (error ? [] : treeCategories),
    [error, treeCategories],
  );

  const subCatalog = useMemo(
    () => catalog?.find((item) => item.id === activeCatalog)?.children,
    [catalog, activeCatalog],
  );

  useEffect(() => {
    if (!activeCatalog && treeCategories?.length) {
      setActiveCatalog(treeCategories[0].id);
    }
  }, [treeCategories, activeCatalog]);

  useNavigationEvent(() => {
    handleClose();
  });

  return (
    <Popper
      anchorEl={anchorEl}
      id={popperId}
      open={isOpenPopper}
      disablePortal
      sx={{
        width: 'calc(100% - 160px)',
        left: '80px !important',
        right: '80px !important',
        zIndex: '100',

        '& > div': {
          boxShadow: 'none',
          backgroundColor: 'transparent',
          padding: '0',
        },
      }}
      onClickAway={handleClickAway}
      modifiers={[
        {
          name: 'offset',
          options: {
            offset: [0, 16],
          },
        },
      ]}
    >
      <div className="grid max-h-[75vh] grid-cols-[270px_1fr] overflow-hidden bg-white">
        <List
          sx={{
            background: '#F6F9FF',
            maxHeight: 'inherit',
            overflowY: 'auto',
            '&::-webkit-scrollbar': {
              width: '4px',
            },
            '&::-webkit-scrollbar-track ': {
              backgroundColor: '#fff',
            },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: '#96A2C1',
              borderRadius: '20px',
            },
          }}
        >
          {catalog?.map((text) => (
            <ListItem key={text.id} disablePadding>
              <ListItemButton
                onMouseEnter={() => handleHover(text.id)}
                sx={{
                  '&:hover': {
                    background: '#FCFDFF',
                  },
                  background: activeCatalog === text.id ? '#FCFDFF' : undefined,
                }}
              >
                <ListItemText sx={LISTITEM_STYLES} primary={text.name} />
              </ListItemButton>
            </ListItem>
          ))}
          <Divider className="my-4" variant="middle" />
          <LinkWithIcons />
        </List>
        <div className="flex max-h-[inherit] w-full flex-col flex-wrap overflow-y-auto p-4">
          {subCatalog?.map((link) => (
            <List key={link.id} sx={{ paddingTop: '0' }}>
              <ListItem
                sx={{
                  paddingTop: '0',
                }}
              >
                <ListItemText
                  sx={MENUHEADING_STYLES}
                  primary={
                    <MuiLink
                      component={Link}
                      href={routes.CATEGORIES.INFO(link.name)}
                      underline="hover"
                    >
                      {link.name}
                    </MuiLink>
                  }
                />
              </ListItem>
              {link.children.map((item) => (
                <ListItem
                  key={item.id}
                  sx={{
                    padding: '0',
                    color: 'text.primary',
                  }}
                >
                  <Link
                    href={routes.CATEGORIES.INFO(item.name)}
                    passHref
                    legacyBehavior
                  >
                    <ListItemButton>
                      <ListItemText primary={item.name} />
                    </ListItemButton>
                  </Link>
                </ListItem>
              ))}
            </List>
          ))}
        </div>
      </div>
    </Popper>
  );
};

export default NavCatalogBtnPopper;
