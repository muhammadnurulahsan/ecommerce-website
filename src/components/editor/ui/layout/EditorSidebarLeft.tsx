import { Element, useEditor } from '@craftjs/core';
import {
  Square,
  TextT,
  Circle,
  Selection,
  ShoppingCart,
  Tag,
  SquaresFour,
  Image as ImageIcon,
} from '@phosphor-icons/react';
import { ReactNode } from 'react';

// Basic
import Button from '../../components/basic/Button';
import Text from '../../components/basic/Text';
import Container from '../../components/basic/Container';
import Box from '../../components/basic/Box';

// Sections
import ProductSection from '../../components/sections/ProductSection';
import PromotionBanner from '../../components/banners/PromotionBanner';
import CategoriesSection from '../../components/sections/CategoriesSection';
import ImageComp from '../../components/basic/Image';
import BrandsSection from '../../components/sections/BrandsSection';
import { CirclesFour } from '@phosphor-icons/react/dist/ssr';
import { Tooltip } from '@/ui-kit/tooltips';
import { Divider } from '@/ui-kit/divider';

const ComponentsContainer = ({ children }: { children: ReactNode }) => {
  return (
    <div className="flex flex-col items-center justify-center gap-3 p-3">
      {children}
    </div>
  );
};

const EditorSidebarLeft = () => {
  const {
    enabled,
    connectors: { create },
  } = useEditor((state) => ({
    enabled: state.options.enabled,
  }));

  if (!enabled) return null;

  return (
    <div className="flex h-full flex-col border-r border-solid border-r-[#EAECF4]">
      <ComponentsContainer>
        <div ref={(ref) => ref && create(ref, <Element is={Box} canvas />)}>
          <Tooltip title="Box" placement="right">
            <div className="cursor-move">
              <Square size={20} />
            </div>
          </Tooltip>
        </div>

        <div
          ref={(ref) => ref && create(ref, <Element is={Container} canvas />)}
        >
          <Tooltip title="Container" placement="right">
            <div className="cursor-move">
              <Selection size={20} />
            </div>
          </Tooltip>
        </div>

        <div ref={(ref) => ref && create(ref, <Text />)}>
          <Tooltip title="Text" placement="right">
            <div className="cursor-move">
              <TextT size={20} />
            </div>
          </Tooltip>
        </div>
        <div ref={(ref) => ref && create(ref, <Button variant="contained" />)}>
          <Tooltip title="Button" placement="right">
            <div className="cursor-move">
              <Circle size={20} />
            </div>
          </Tooltip>
        </div>
        <div ref={(ref) => ref && create(ref, <ImageComp />)}>
          <Tooltip title="Image" placement="right">
            <div className="cursor-move">
              <ImageIcon size={20} />
            </div>
          </Tooltip>
        </div>
      </ComponentsContainer>
      <Divider />

      <ComponentsContainer>
        <div
          ref={(ref) =>
            ref &&
            create(ref, <Element is={ProductSection} variant="carousel" />)
          }
        >
          <Tooltip title="Products List" placement="right">
            <div className="cursor-move">
              <ShoppingCart size={20} />
            </div>
          </Tooltip>
        </div>

        <div
          ref={(ref) =>
            ref &&
            create(ref, <Element is={PromotionBanner} imagePosition="left" />)
          }
        >
          <Tooltip title="Promotion Banner" placement="right">
            <div className="cursor-move">
              <Tag size={20} />
            </div>
          </Tooltip>
        </div>

        <div
          ref={(ref) =>
            ref && create(ref, <Element is={CategoriesSection} ids={[]} />)
          }
        >
          <Tooltip title="Categories Section" placement="right">
            <div className="cursor-move">
              <SquaresFour size={20} />
            </div>
          </Tooltip>
        </div>
        <div
          ref={(ref) =>
            ref && create(ref, <Element is={BrandsSection} ids={[]} />)
          }
        >
          <Tooltip title="Brands Section" placement="right">
            <div className="cursor-move">
              <CirclesFour size={20} />
            </div>
          </Tooltip>
        </div>
      </ComponentsContainer>
    </div>
  );
};

export default EditorSidebarLeft;
