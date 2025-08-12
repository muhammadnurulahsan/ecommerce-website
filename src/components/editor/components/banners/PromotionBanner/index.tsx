import { UserComponent } from '@/components/editor/types';
import { Element } from '@craftjs/core';
import Box, { BoxStyleProps } from '../../basic/Box';
import Image from '../../basic/Image';
import Text from '../../basic/Text';
import Button from '../../basic/Button';
import PromotionBannerSettings from './PromotionBanner.settings';
import { promotionBannerLinkedNodes } from './constants';

export type PromotionBannerProps = BoxStyleProps & {
  imagePosition: 'left' | 'right';
};

const PromotionBanner: UserComponent<PromotionBannerProps> = ({
  responsiveStyles,
  imagePosition: bannerSide,
}) => {
  const BannerContent = (
    <Element
      is={Image}
      id={promotionBannerLinkedNodes.Image}
      responsiveStyles={{
        large: {
          flex: '1',
          height: '100%',
          maxWidth: '400px',
        },
      }}
    />
  );

  return (
    <Box responsiveStyles={responsiveStyles}>
      {bannerSide === 'left' && BannerContent}
      <Element
        is={Box}
        canvas
        id={promotionBannerLinkedNodes.TextContainer}
        responsiveStyles={{
          large: {
            display: 'flex',
            flex: '1',
            height: '100%',
            flexDirection: 'column',
            alignItems: 'start',
            justifyContent: 'center',
          },
        }}
      >
        <Element
          is={Text}
          id="Text"
          text={'Title'}
          responsiveStyles={{
            large: {
              fontSize: '34px',
              fontWeight: '600',
            },
          }}
        />
        <Element
          is={Text}
          id="SubText"
          text={'Sub Title'}
          responsiveStyles={{
            large: {
              fontSize: '34px',
              fontWeight: '600',
            },
          }}
        />

        <Element
          is={Button}
          variant="banner-black"
          text="Shop Now"
          responsiveStyles={{
            large: {
              margin: ['32px', '0px', '0px', '0px'],
            },
          }}
          size="large"
        />
      </Element>
      {bannerSide === 'right' && BannerContent}
    </Box>
  );
};

PromotionBanner.craft = {
  props: {
    responsiveStyles: {
      large: {
        display: 'flex',
        flexDirection: 'row',
        alignItems: 'center',
        padding: ['0px', '0px', '0px', '0px'],
        gap: ['0px', '20px'],
        backgroundColor: '#F6F9FF',
        overflow: 'hidden',
        borderRadius: '20px',
        height: '200px',
      },
    },
    imagePosition: 'right',
  },
  custom: {
    displayName: 'Promotion Banner',
  },
  related: {
    settings: PromotionBannerSettings,
  },
};

export default PromotionBanner;
