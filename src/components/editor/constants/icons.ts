import { COMPONENT_IDENTIFIERS } from './identifiers';
import {
  Circle,
  Link,
  ShoppingCart,
  Square,
  Tag,
  TextT,
  Image as ImageIcon,
  Selection,
  SquaresFour,
  CirclesFour,
} from '@phosphor-icons/react';

export const getComponentIcon = (name: string) => {
  return (
    {
      [COMPONENT_IDENTIFIERS.Box]: Square,
      [COMPONENT_IDENTIFIERS.Text]: TextT,
      [COMPONENT_IDENTIFIERS.Image]: ImageIcon,
      [COMPONENT_IDENTIFIERS.BannerButton]: Circle,
      [COMPONENT_IDENTIFIERS.PromotionBanner]: Tag,
      [COMPONENT_IDENTIFIERS.ProductSection]: ShoppingCart,
      [COMPONENT_IDENTIFIERS.Container]: Selection,
      [COMPONENT_IDENTIFIERS.Button]: Circle,
      [COMPONENT_IDENTIFIERS.LinkBox]: Link,
      [COMPONENT_IDENTIFIERS.CategoriesSection]: SquaresFour,
      [COMPONENT_IDENTIFIERS.BrandsSection]: CirclesFour,
    }[name] || Square
  );
};
