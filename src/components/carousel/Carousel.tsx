'use client';
import { Button, ButtonBaseProps } from '@mui/material';
import { useTheme } from '@mui/material/styles';
import { styled } from '@mui/material/styles';
import { CaretLeft, CaretRight } from '@phosphor-icons/react/dist/ssr';
import Dot from './CarouselDot';
import useEmblaCarousel from 'embla-carousel-react';
import { useCarouselState } from '@/hooks/useCarouselState';
import { HTMLAttributes, ReactNode } from 'react';
import styles from './Carousel.module.css';
import { cx } from 'cva';
import { OptionsType } from 'embla-carousel-autoplay/components/Options';

interface SlideBtnProps extends ButtonBaseProps {
  position: 'left' | 'right';
}

const SlideBtn = styled(Button, {
  shouldForwardProp: (prop) => prop !== 'position',
})<SlideBtnProps>(({ theme, position }) => ({
  display: 'none',
  position: 'absolute',
  padding: '4px',
  top: '35%',
  transform: 'translate(0, -50%)',
  left: position === 'right' ? '100%' : 'auto',
  right: position === 'left' ? '100%' : 'auto',
  color: theme.palette.primary.main,
  borderRadius: '2px',
  zIndex: 1,
  cursor: 'pointer',
  // backgroundColor: theme.palette.primary.main,
  width: 'fit-content',
  minWidth: 'auto',

  ':hover': {
    color: theme.palette.primary.dark,
  },

  ':disabled': {
    color: '#96A2C1',
  },

  [theme.breakpoints.up('sm')]: {
    display: 'flex',
  },
  [theme.breakpoints.up('lg')]: {
    left: position === 'right' ? 'calc(100% + 16px)' : 'auto',
    right: position === 'left' ? 'calc(100% + 16px)' : 'auto',
  },
}));

export const CarouselSlide = ({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) => {
  return <div className={cx(styles.slide, className)}>{children}</div>;
};

interface CustomArrowProps {
  onClick?: () => void;
}

const NextArrow = (props: CustomArrowProps) => {
  const { onClick } = props;

  return (
    <SlideBtn
      onClick={onClick}
      position="right"
      disabled={!onClick}
      aria-label="Next slide"
    >
      <CaretRight size={32} />
    </SlideBtn>
  );
};

const PrevArrow = (props: CustomArrowProps) => {
  const { onClick } = props;

  return (
    <SlideBtn
      onClick={props.onClick}
      position="left"
      disabled={!onClick}
      aria-label="Previous slide"
    >
      <CaretLeft size={32} />
    </SlideBtn>
  );
};

const Carousel = ({
  children,
  slotProps,
  containerRef,
  hideArrows,
  hideDots,
  draggableOnDesktop,
  carouselOptions,
}: {
  children: ReactNode;
  slotProps?: {
    root?: HTMLAttributes<HTMLDivElement>;
    container?: HTMLAttributes<HTMLDivElement>;
  };
  containerRef?: React.MutableRefObject<HTMLDivElement | null>;
  hideDots?: boolean;
  hideArrows?: boolean;
  draggableOnDesktop?: boolean;
  carouselOptions?: Partial<OptionsType>;
}) => {
  const theme = useTheme();
  const [emblaRef, emblaApi] = useEmblaCarousel({
    slidesToScroll: 'auto',
    align: 'start',
    breakpoints: draggableOnDesktop
      ? undefined
      : {
          [`(min-width: ${theme.breakpoints.values.md satisfies number}px)`]: {
            draggable: false,
          },
        },
    ...carouselOptions,
  });

  const {
    state: carouselState,
    goToNext,
    goToSlide,
    goToPrevious,
  } = useCarouselState(emblaApi);

  return (
    <div
      {...slotProps?.root}
      className={cx(styles.root, slotProps?.root?.className)}
    >
      {hideArrows ? null : (
        <>
          <PrevArrow
            onClick={carouselState.prevEnabled ? goToPrevious : undefined}
          />
          <NextArrow
            onClick={carouselState.nextEnabled ? goToNext : undefined}
          />
        </>
      )}

      <div
        {...slotProps?.container}
        className={cx(styles.container, slotProps?.container?.className)}
        ref={(node) => {
          emblaRef(node);

          if (containerRef) {
            containerRef.current = node;
          }
        }}
      >
        <div className="ml-[calc(15px*-1)] flex md:ml-[calc(20px*-1)]">
          {children}
        </div>
      </div>

      {hideDots ? null : (
        <div className="mt-6 flex min-h-[10px] justify-center gap-2 sm:hidden">
          {carouselState.scrollSnaps.map((_, index) => {
            return (
              <Dot
                key={`${index}-carousel-dot`}
                aria-label={`Go to slide ${index}`}
                selected={index === carouselState.currentIndex}
                onClick={() => goToSlide(index)}
              />
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Carousel;
