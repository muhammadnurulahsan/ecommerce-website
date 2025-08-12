import { useState } from 'react';

const usePopper = (id?: string) => {
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);

  const handleClick = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  const handleClickAway = () => setAnchorEl(null);

  const open = Boolean(anchorEl);
  const resulTid = open && id ? id : undefined;

  return {
    open,
    id: resulTid,
    popperAria: {
      id: resulTid,
    },
    buttonAria: {
      'aria-describedby': resulTid,
    },
    handleClick,
    handleClickAway,
    anchorEl,
    handleClose,
  };
};

export default usePopper;
