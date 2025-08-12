import { useEffect, useId, useState } from 'react';
import { ListBullets, X } from '@phosphor-icons/react/dist/ssr';
import usePopper from '@/hooks/usePopper';
import { ContainedButton } from '@/ui-kit/buttons';
import dynamic from 'next/dynamic';
import { useNavigationEvent } from '@/hooks/useNavigationEvent';

const NavCatalogBtnPopper = dynamic(() => import('./NavCatalogBtnPopper'));

const NavCatalogBtn = () => {
  const id = useId();
  const [isFirstOpen, setIsFirstOpen] = useState(false);
  const {
    handleClick,
    handleClickAway,
    open: isOpenPopper,
    id: popperId,
    anchorEl,
    handleClose,
  } = usePopper(`${id}-navbar-popper`);

  useEffect(() => {
    if (isOpenPopper && !isFirstOpen) {
      setIsFirstOpen(true);
    }
  }, [isFirstOpen, isOpenPopper]);

  useNavigationEvent(() => {
    handleClose();
  });

  return (
    <>
      <ContainedButton
        aria-haspopup="true"
        aria-expanded={isOpenPopper ? 'true' : undefined}
        aria-controls={popperId}
        startIcon={
          isOpenPopper ? (
            <X color="#fff" weight="bold" size={18} />
          ) : (
            <ListBullets weight="bold" size={18} />
          )
        }
        className="min-w-[150px]"
        onClick={handleClick}
      >
        Catalog
      </ContainedButton>
      {isFirstOpen && (
        <NavCatalogBtnPopper
          id={popperId}
          anchorEl={anchorEl}
          handleClickAway={handleClickAway}
          handleClose={handleClose}
          open={isOpenPopper}
        />
      )}
    </>
  );
};

export default NavCatalogBtn;
