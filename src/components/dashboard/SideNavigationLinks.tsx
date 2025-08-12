import {
  Children,
  cloneElement,
  ReactNode,
  isValidElement,
  ReactElement,
  ComponentProps,
} from 'react';
import {
  // Collapse,
  // List,
  Theme,
  useMediaQuery,
} from '@mui/material';
import NextLink from 'next/link';
import { usePathname } from 'next/navigation';
import { CaretRight } from '@phosphor-icons/react/dist/ssr';
import { ConditionalWrapper } from '@/ui-kit/containers';
import { Divider } from '@/ui-kit/divider';
import { Link, Typography } from '@/ui-kit/typography';

interface Item {
  label: string;
  value: string;
  onClick?: () => void;
  disabled?: boolean;
  rightIcon?: ReactNode;
  leftIcon?: ReactNode;
  counter?: number;
  // children?: Omit<Item, 'icon'>[];
  exact?: boolean;
  color?: 'error' | 'default';
  avoidNextLink?: boolean;
}

const CounterBox = ({ count }: { count: number }) => (
  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-error-main text-xs text-white">
    {count}
  </span>
);

// const NestedLink = ({
//   item,
//   active,
//   pathname,
// }: {
//   item: Item;
//   active: boolean;
//   pathname: string;
// }) => (
//   <Collapse in={active} timeout="auto" unmountOnExit>
//     <List component="div" disablePadding>
//       {item.children?.map((child, key) => {
//         const active = item.exact
//           ? pathname === item.value
//           : pathname.includes(item.value);
//
//         return (
//           <NextLink href={child.value} passHref legacyBehavior key={key}>
//             <Typography
//               component="a"
//               sx={{
//                 textDecoration: 'none',
//                 alignSelf: 'flex-start',
//                 color: active ? 'text.primary' : '#96A2C1',
//                 fontWeight: 400,
//                 fontSize: '16px',
//                 lineHeight: '18px',
//                 display: 'flex',
//                 gap: '8px',
//                 margin: '16px 0 0 8px',
//                 position: 'relative',
//                 '&:hover': {
//                   color: 'primary.main',
//                 },
//                 '&::before': {
//                   content: '" "',
//                   height: '8px',
//                   width: '8px',
//                   borderRadius: '90px',
//                   backgroundColor: 'primary.main',
//                   marginBlock: 'auto',
//                   display: active ? 'block' : 'none',
//                 },
//               }}
//             >
//               {child.label}
//             </Typography>
//           </NextLink>
//         );
//       })}
//     </List>
//   </Collapse>
// );

export const SideLink = ({
  item,
  showMobile,
  onlyMobile = false,
}: {
  item: Item;
  showMobile?: boolean;
  onlyMobile?: boolean;
}) => {
  const pathname = usePathname();
  const active = item.exact
    ? pathname === item.value
    : pathname.includes(item.value);

  let itemColor = 'text-text-primary';

  if (item.disabled) {
    itemColor = 'text-text-secondary';
  } else if (item.color) {
    if (item.color === 'error') {
      itemColor = 'text-error-main';
    }
  }

  const NoShowMobileComp = item.disabled ? 'span' : NextLink;

  return showMobile ? (
    <ConditionalWrapper
      condition={!item.disabled}
      wrapper={(children) => {
        return (
          <ConditionalWrapper
            condition={!!item.avoidNextLink === false}
            wrapper={(children) => (
              <NextLink legacyBehavior passHref href={item.value}>
                {children}
              </NextLink>
            )}
          >
            <Link
              className="flex flex-col gap-y-4 text-left"
              underline="none"
              href={item.value}
              onClick={item.onClick}
            >
              {children}
            </Link>
          </ConditionalWrapper>
        );
      }}
      elseWrapper={(c) => {
        return (
          <div className="flex flex-col gap-y-4 text-left no-underline">
            {c}
          </div>
        );
      }}
    >
      <>
        <div className={`flex w-full items-center ${itemColor}`}>
          <Typography
            className="flex flex-1 items-center gap-3 text-base/none font-medium"
            component="span"
          >
            {item?.leftIcon}
            {item.label}
            {item.counter && <CounterBox count={item.counter} />}
          </Typography>
          {item.rightIcon ? (
            item.rightIcon
          ) : (
            <CaretRight size={16} weight="light" />
          )}
        </div>
        <Divider />
      </>
    </ConditionalWrapper>
  ) : (
    <div className={`${onlyMobile ? 'sm:hidden' : ''}`}>
      <div className="flex items-center justify-between">
        <Typography
          className={`flex items-center gap-2 self-start text-base/none font-normal no-underline ${
            item.disabled
              ? 'text-text-secondary'
              : 'text-text-primary hover:text-primary-main'
          } ${active ? 'gap-2.5 rounded-sm bg-[#DDDCFF] px-4 py-1' : ''}`}
          asChild
        >
          <NoShowMobileComp href={item.value}>
            {item?.leftIcon && <div>{item.leftIcon}</div>}
            {/* The div is needed so the icon will cover their assigned size */}
            {item.label}
          </NoShowMobileComp>
        </Typography>

        {typeof item.counter !== 'undefined' && (
          <CounterBox count={item.counter as number} />
        )}
      </div>
      {/* {item.children && ( */}
      {/*   <NestedLink item={item} active={active} pathname={pathname} /> */}
      {/* )} */}
    </div>
  );
};

export const SideNavigationLinks = ({ items }: { items: ReactNode[] }) => {
  const isMobile = useMediaQuery((theme: Theme) =>
    theme.breakpoints.down('md'),
  );

  return (
    <nav className="flex flex-col gap-4">
      {Children.map<ReactNode, ReactNode>(items, (child) => {
        if (isValidElement(child)) {
          return cloneElement(
            child as ReactElement<ComponentProps<typeof SideLink>>,
            { showMobile: isMobile },
          );
        }
      })}
    </nav>
  );
};
