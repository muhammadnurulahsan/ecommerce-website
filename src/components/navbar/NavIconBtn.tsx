import { IconButton, IconButtonProps } from '@/ui-kit/buttons';
import { Badge } from '@mui/material';
import { ReactNode, forwardRef } from 'react';

const NavIconBtn = forwardRef<
  HTMLButtonElement,
  {
    icon: ReactNode;
    count?: number;
    color?: 'default' | 'primary';
  } & IconButtonProps
>(function NavIconBtn({ icon /* , title */, count, color, ...props }, ref) {
  return (
    <IconButton
      className={`flex flex-col items-center p-0 ${
        color === 'primary' ? 'text-primary-main' : 'text-text-primary'
      } hover:text-primary-main`}
      {...props}
      ref={ref}
    >
      <Badge
        badgeContent={count}
        color="error"
        slotProps={{
          badge: {
            className:
              'h-[14px] w-[14px] rounded-full border-white top-[5px] left-[5px] p-2 border-solid border-2 text-xs leading-none',
          },
        }}
      >
        {icon}
      </Badge>
      {/* {title && ( */}
      {/*   <Typography */}
      {/*     component="span" */}
      {/*     className={`text-sm leading-none ${ */}
      {/*       color === 'primary' ? 'text-primary-dark' : 'text-text-primary' */}
      {/*     }`} */}
      {/*   > */}
      {/*     {title} */}
      {/*   </Typography> */}
      {/* )} */}
    </IconButton>
  );
});

export default NavIconBtn;
