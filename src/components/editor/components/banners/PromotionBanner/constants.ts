// these ids can't be replaced, they must be kept as is
export const promotionBannerLinkedNodes = {
  Image: 'Image',
  TextContainer: 'TextContainer',
  // they are just the direct children of PromotionBanner
  // the children of the direct children are not needed
} as const;
