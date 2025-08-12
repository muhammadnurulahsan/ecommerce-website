import { ReactNode } from 'react';
import { PromotionBannerProps } from '.';
import { BoxRender } from '../../basic/Box/Box.render';
import { promotionBannerLinkedNodes } from './constants';

export const PromotionBannerRender = ({
  responsiveStyles,
  imagePosition: bannerSide,
  components,
}: PromotionBannerProps & {
  components: Record<keyof typeof promotionBannerLinkedNodes, ReactNode>;
}) => {
  const BannerContent = components[promotionBannerLinkedNodes.Image];

  return (
    <BoxRender responsiveStyles={responsiveStyles}>
      {bannerSide === 'left' && BannerContent}
      {components[promotionBannerLinkedNodes.TextContainer]}
      {bannerSide === 'right' && BannerContent}
    </BoxRender>
  );
};
