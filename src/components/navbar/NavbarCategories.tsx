import { FlameIcon } from '@/assets/icons/FlameIcon';
import routes from '@/constants/routes';
import { useNavCategories } from '@/hooks/queries/useCategories';
import usePopper from '@/hooks/usePopper';
import { Category } from '@/types/categories';
import { ButtonBase } from '@/ui-kit/buttons';
import { ConditionalWrapper, CustomContainer } from '@/ui-kit/containers';
import { Divider } from '@/ui-kit/divider';
import { Popper } from '@/ui-kit/tooltips';
import {
  ArrowCounterClockwise,
  FileText,
  RocketLaunch,
} from '@phosphor-icons/react/dist/ssr';
import { cx } from 'cva';
import Link from 'next/link';
import React, {
  MouseEvent,
  ReactNode,
  RefObject,
  useCallback,
  useEffect,
  useMemo,
  useState,
} from 'react';

const isFocusingInput = () =>
  ['input', 'select', 'button', 'textarea'].includes(
    document.activeElement?.tagName.toLowerCase() || '',
  );

const ListItem = ({
  title,
  onClick,
  href,
  icon,
  selected,
}: {
  title: string;
  onClick?: () => void;
  href?: string;
  icon?: ReactNode;
  selected?: boolean;
}) => {
  return (
    <li
      className={`text-base/none font-medium hover:text-primary-main ${
        selected ? 'text-primary-main' : ''
      }`}
    >
      <ConditionalWrapper
        condition={!!href}
        wrapper={(children) => (
          <Link passHref legacyBehavior href={href!} onClick={onClick}>
            {children}
          </Link>
        )}
      >
        <ButtonBase
          className="flex w-full items-center justify-start gap-2 py-3 pr-2"
          onClick={onClick}
        >
          {icon}
          {title}
        </ButtonBase>
      </ConditionalWrapper>
    </li>
  );
};

const NavbarCategories = ({
  showBackdrop,
  hideBackdrop,
  headerRef,
}: {
  showBackdrop: () => void;
  hideBackdrop: () => void;
  headerRef: RefObject<HTMLElement>;
}): JSX.Element => {
  const { categories, treeCategories } = useNavCategories();
  const { handleClickAway, anchorEl, handleClick, handleClose, open } =
    usePopper();
  const [selectedId, setSelectedId] = useState<number | null>(null);

  const selectedCategory = useMemo(() => {
    if (!selectedId) return null;
    if (!open) return null;
    return treeCategories?.find((c) => c.id === selectedId);
  }, [open, selectedId, treeCategories]);

  const showCategories = (e: MouseEvent<HTMLElement>, c: Category) => {
    handleClick(e);
    showBackdrop();
    setSelectedId(c.id);
  };

  const hideCategories = useCallback(() => {
    if (isFocusingInput()) {
      return;
    }

    handleClose();
    hideBackdrop();
    setSelectedId(null);
  }, [handleClose, hideBackdrop]);

  useEffect(() => {
    if (!headerRef.current) return;
    const header = headerRef.current;

    const handleLeave = () => {
      hideCategories();
    };

    header.addEventListener('mouseleave', handleLeave);
    return () => {
      header.removeEventListener('mouseleave', handleLeave);
    };
  }, [headerRef, hideCategories]);

  return (
    <>
      <ul className="flex h-full items-center gap-6">
        {categories?.slice(0, 5)?.map((c) => {
          const isSelected = selectedCategory?.id === c.id;
          return (
            <li
              key={c.id}
              className="group relative flex h-10 flex-1 cursor-pointer items-center whitespace-nowrap border-b-2 border-solid border-transparent text-sm/normal font-medium transition-colors hover:text-primary-main"
              onMouseEnter={(e) => {
                if (isFocusingInput()) return;
                showCategories(e, c);
              }}
              // onClick={(e) => {
              //   showCategories(e, c);
              // }}
            >
              <Link
                href={
                  c.parentId
                    ? routes.CATEGORIES.INFO(c.slug)
                    : routes.CATALOG.INFO(c.slug, c.id)
                }
              >
                {c.name}
                <div
                  className={cx(
                    'absolute bottom-0 h-0.5 w-0 bg-primary-main transition-all duration-300 group-hover:w-full',
                    isSelected && 'w-full',
                  )}
                ></div>
              </Link>
            </li>
          );
        })}
      </ul>
      <Popper
        open={open}
        anchorEl={anchorEl}
        onClickAway={() => {
          handleClickAway();
          hideCategories();
        }}
        disablePortal
        slotProps={{
          root: {
            className: 'z-50 w-full shadow-none',
          },
          paper: {
            className: 'w-full rounded-none py-2.5 p-0 shadow-none',
          },
        }}
        modifiers={[
          {
            name: 'offset',
            options: {
              offset: [0, 16],
            },
          },
        ]}
      >
        <CustomContainer>
          <div className="flex h-[400px] max-h-[70vh] gap-14 pl-[68px]">
            <div className="flex flex-col">
              <ul className="flex-1">
                <ListItem title="All Categories" selected />
              </ul>

              <Divider className="my-2" />

              <ul>
                <ListItem
                  title="Sale"
                  icon={<FlameIcon />}
                  href={routes.SEARCH.INDEX({
                    with_discount: true,
                  })}
                  onClick={hideCategories}
                />
                <ListItem
                  title="Recently Viewed Items"
                  icon={<ArrowCounterClockwise size={18} />}
                  href={routes.RECENTLY_VIEWED.INDEX}
                  onClick={hideCategories}
                />
                <ListItem
                  title="Become a Seller"
                  icon={<RocketLaunch size={18} />}
                  href={routes.SELL.INDEX}
                  onClick={hideCategories}
                />
                <ListItem
                  title="Blog"
                  icon={<FileText size={18} />}
                  href={routes.BLOG.INDEX}
                  onClick={hideCategories}
                />
              </ul>
            </div>

            <Divider orientation="vertical" flexItem />

            <ul className="flex flex-1 flex-col flex-wrap gap-x-14">
              {selectedCategory?.children.map((c) => (
                <ListItem
                  key={c.id}
                  title={c.name}
                  href={routes.CATEGORIES.INFO(c.name)}
                  onClick={hideCategories}
                />
              ))}
            </ul>
          </div>
        </CustomContainer>
      </Popper>
    </>
  );
};

export default NavbarCategories;
