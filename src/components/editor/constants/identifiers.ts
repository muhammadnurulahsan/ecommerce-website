// INFO: The values shouldn't change, otherwise we won't be able to load the saved data
// for SSR, we need to use the same identifiers on the server and client side
export const COMPONENT_IDENTIFIERS = {
  // Basic
  Button: 'Button',
  Box: 'Box',
  Container: 'Container',
  Text: 'Text',
  Image: 'Image',
  LinkBox: 'LinkBox',

  // Sections
  ProductSection: 'ProductSection',
  SectionContainer: 'SectionContainer',
  CategoriesSection: 'CategoriesSection',
  BrandsSection: 'BrandsSection',

  // Banners
  PromotionBanner: 'PromotionBanner',

  // Others
  BannerButton: 'BannerButton',
};
