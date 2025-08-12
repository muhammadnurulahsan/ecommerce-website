'use client';
import { useState, useEffect, useMemo } from 'react';
import Image from 'next/image';
import useEmblaCarousel from 'embla-carousel-react';
import LightboxComponent from '@/ui-kit/LightBox';
import { Slide } from 'yet-another-react-lightbox';
import { cx } from 'cva';
import { getImageSizes } from '@/utils/images';
import { IconButton } from '@/ui-kit/buttons';
import { ShareNetwork, Warning } from '@phosphor-icons/react/dist/ssr';
import { styled } from '@mui/material/styles';
import { IconButton as MuiIconButton } from '@mui/material';
import { Product } from '@/types/products';
import useMenu from '@/hooks/useMenu';
import { Menu, MenuItem } from '@/ui-kit/menu';
import { getShareUrl } from '@/utils/share';
import { FacebookIcon } from '@/assets/icons/FacebookIcon';
import { TwitterIcon } from '@/assets/icons/TwitterIcon';
import useProfile from '@/hooks/queries/useProfile';
import { USER_ROLES } from '@/constants/auth';
import useAuthModalStore from '@/hooks/stores/useAuthModalStore';
import { LoadingBackdrop } from '@/ui-kit/backdrops';
import dynamic from 'next/dynamic';

const ReportProductModal = dynamic(
  () => import('@/components/modals/ReportProductModal'),
  {
    ssr: false,
    loading: () => <LoadingBackdrop open={true} />,
  },
);

export interface SlideItemT {
  url: string;
  title: string;
}

interface Props {
  slides: SlideItemT[];
  product: Product;
}

const SocialIconButton = styled(MuiIconButton)(({ theme }) => ({
  padding: 0,
  alignItems: 'center',
  '& path': {
    transition: 'all .3s ease',
  },

  '& path:nth-of-type(2)': {
    fill: theme.palette.text.secondary,
  },

  '&:hover path:nth-of-type(1)': {
    fill: 'white',
    transition: 'all 0.3s',
  },

  '&:hover path': {
    fill: theme.palette.primary.main,
    transition: 'all 0.3s',
  },
}));

const ShareNetworkMenu = ({
  product,
  mobile,
}: {
  product: Product;
  mobile: boolean;
}) => {
  const { open, menuAria, buttonAria, handleClick, anchorEl, handleClose } =
    useMenu();
  const pageUrl = typeof window === 'undefined' ? '' : window.location.href;

  return (
    <>
      <Menu
        open={open}
        onClose={handleClose}
        anchorEl={anchorEl}
        {...menuAria}
        slotProps={{
          paper: {
            className: 'w-auto',
          },
        }}
      >
        <MenuItem
          href={getShareUrl('facebook', {
            pageUrl: pageUrl,
            title: product.name,
          })}
          target="_blank"
          className="[&>a]:flex [&>a]:items-center"
        >
          <SocialIconButton>
            <FacebookIcon width={24} height={24} />
          </SocialIconButton>
          Facebook
        </MenuItem>
        <MenuItem
          href={getShareUrl('twitter', {
            pageUrl: pageUrl,
            title: product.name,
          })}
          target="_blank"
          className="[&>a]:flex [&>a]:items-center"
        >
          <SocialIconButton>
            <TwitterIcon width={24} height={24} />
          </SocialIconButton>
          Twitter
        </MenuItem>
      </Menu>
      <IconButton
        className={mobile ? 'p-0' : ''}
        aria-label="Share Product"
        onClick={handleClick}
        {...buttonAria}
      >
        <ShareNetwork size={24} className="text-text-primary" weight="bold" />
      </IconButton>
    </>
  );
};

const ReportProductButton = ({
  productId,
  mobile,
}: {
  productId: number;
  mobile: boolean;
}) => {
  const [isReporting, setIsReporting] = useState(false);
  const [isFirstReporting, setIsFirstReporting] = useState(false);
  const { profile } = useProfile();
  const openAuth = useAuthModalStore((state) => state.open);

  const handleReportClick = () => {
    if (!profile) {
      openAuth('login');
    }
    if (profile?.role !== USER_ROLES.USER) {
      return;
    }
    setIsReporting(true);
    setIsFirstReporting(true);
  };

  return (
    <>
      {profile && isFirstReporting && (
        <ReportProductModal
          open={isReporting}
          onClose={() => {
            setIsReporting(false);
          }}
          productId={productId}
        />
      )}
      <IconButton className={mobile ? 'p-0' : ''} onClick={handleReportClick}>
        <Warning size={24} className="text-error-main" weight="bold" />
      </IconButton>
    </>
  );
};

const ProductCarousel: React.FC<Props> = ({ slides, product }: Props) => {
  const [emblaRef, emblaApi] = useEmblaCarousel();
  const [currentIndex, setCurrentIndex] = useState<number>(0);

  const goToSlide = (index: number) => emblaApi?.scrollTo(index);

  useEffect(() => {
    if (!emblaApi) return;

    emblaApi.on('select', () => {
      setCurrentIndex(emblaApi.selectedScrollSnap());
    });
  }, [emblaApi]);

  const LightBoxSlides = useMemo(() => {
    const newSlides: Slide[] = slides.map((it) => ({
      src: it.url,
      title: '',
    }));

    return newSlides;
  }, [slides]);

  const [openLightBox, setOpenLightBox] = useState(false);
  const [lightBoxIndex, setLightBoxIndex] = useState(0);

  const handleChangeSlide = (index: number) => {
    setLightBoxIndex(index);
    setCurrentIndex(index);
    goToSlide(index);
  };
  return (
    <>
      <div className="flex justify-end gap-4 pb-2.5 md:hidden">
        <ReportProductButton productId={product.id} mobile />
        <ShareNetworkMenu product={product} mobile />
      </div>
      <div className="flex flex-col gap-3  md:max-w-[500px]">
        <div
          className="relative overflow-hidden rounded-lg md:rounded-[10px]"
          ref={emblaRef}
        >
          <div className="flex">
            {slides.map((slide, index) => (
              <div
                className="relative h-[375px] flex-[0_0_100%] sm:h-[500px]"
                key={slide.title}
              >
                <Image
                  className="cursor-pointer object-cover"
                  priority={index === currentIndex}
                  src={slide.url}
                  fill
                  sizes={getImageSizes({
                    sm: '300px',
                    default: '500px',
                  })}
                  alt={slide.title}
                  onClick={() => {
                    setOpenLightBox(true);
                  }}
                />
              </div>
            ))}
          </div>

          <div className="absolute left-2 top-2 hidden items-center  gap-2 md:flex">
            <ReportProductButton productId={product.id} mobile={false} />
            <ShareNetworkMenu product={product} mobile={false} />
          </div>
        </div>
        <div className="hidden flex-wrap gap-3 md:flex">
          {slides.map((slide, index) => (
            <button
              key={`${slide.title}-carousel-btn`}
              onClick={() => handleChangeSlide(index)}
              className={cx(
                'relative h-[60px] w-[60px] cursor-pointer overflow-hidden rounded',
                currentIndex === index &&
                  'border-2 border-solid border-primary-main',
              )}
              aria-label={`Go to slide ${index + 1}`}
            >
              <Image
                className="object-cover"
                src={slide.url}
                fill
                sizes="60px"
                alt={slide.title}
              />
            </button>
          ))}
        </div>
        <div className="flex justify-center gap-4 md:hidden">
          {slides.map((slide, index) => (
            <button
              key={`${slide.title}-carousel-btn-mobile`}
              onClick={() => handleChangeSlide(index)}
              // className={cx(
              //   'relative h-[60px] w-[60px] cursor-pointer overflow-hidden rounded',
              //   currentIndex === index &&
              //     'border-2 border-solid border-primary-main',
              // )}
              className={cx(
                'h-1.5 rounded-full',
                currentIndex === index
                  ? 'w-7 bg-primary-main'
                  : 'w-4 bg-grey-main',
              )}
              aria-label={`Go to slide ${index + 1}`}
            ></button>
          ))}
        </div>
      </div>
      <LightboxComponent
        open={openLightBox}
        slides={LightBoxSlides}
        close={() => setOpenLightBox(false)}
        index={lightBoxIndex}
      />
    </>
  );
};

export default ProductCarousel;
