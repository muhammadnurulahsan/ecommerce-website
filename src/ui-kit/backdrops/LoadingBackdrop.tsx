import { Loader } from '../adornments/Loader';

interface LoadingBackdropProps {
  open: boolean;
}

export const LoadingBackdrop = ({ open }: LoadingBackdropProps) => {
  return (
    <div
      aria-hidden="true"
      // the z-[1201] is to match to the Backdrop of Mui
      // it's equal to drawer z-index + 1
      // https://mui.com/material-ui/customization/z-index/
      className={`fixed bottom-0 left-0 right-0 top-0 z-[1201] flex items-center justify-center bg-[rgba(51,62,92,0.7)] text-white 
transition-opacity duration-300 
${open ? 'visible' : 'invisible'}`}
    >
      <Loader size={54} />
    </div>
  );
};
