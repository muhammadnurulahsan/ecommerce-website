/* eslint-disable @typescript-eslint/no-explicit-any */
import { COMPONENT_IDENTIFIERS } from '../constants/identifiers';
import { EditorPageData } from '../types';

import { TextRender } from '../components/basic/Text/Text.render';
import { BoxRender } from '../components/basic/Box/Box.render';
import { ButtonRender } from '../components/basic/Button/Button.render';
import { ContainerRender } from '../components/basic/Container/Container.render';
import { SectionContainerRender } from '../components/sections/SectionContainer/SectionContainer.render';
import { ProductSectionRender } from '../components/sections/ProductSection/ProductSection.render';
import { ImageRender } from '../components/basic/Image/Image.render';
import { CategoriesSectionRender } from '../components/sections/CategoriesSection/CategoriesSection.render';
import { PromotionBannerRender } from '../components/banners/PromotionBanner/PromotionBanner.render';
import { LinkBoxRender } from '../components/basic/LinkBox/LinkBox.render';
import { BrandsSectionRender } from '../components/sections/BrandsSection/BrandsSection.render';

const getTypeName = (node: any) => {
  let typeName = '';

  if (typeof node.type === 'object') {
    typeName = node.type.resolvedName;
  } else {
    typeName = node.type;
  }

  return typeName;
};

const relevantPriorityComponents = [
  COMPONENT_IDENTIFIERS.ProductSection,
  COMPONENT_IDENTIFIERS.CategoriesSection,
  COMPONENT_IDENTIFIERS.BrandsSection,
  COMPONENT_IDENTIFIERS.PromotionBanner,
  COMPONENT_IDENTIFIERS.Image,
];

const UserNode = ({
  node,
  data,
  relevantIndex,
}: {
  node: any;
  data: any;
  relevantIndex: number;
}) => {
  const typeName = getTypeName(node);

  const children = node.nodes.map((x: string, index: number) => {
    const typeName = getTypeName(data[x]);
    let node = data[x];

    if (relevantPriorityComponents.includes(typeName) && relevantIndex < 1) {
      node = {
        ...node,
        props: {
          ...node.props,
          priority: true,
        },
      };

      relevantIndex++;
    }

    return <UserNode data={data} key={x} node={node} relevantIndex={index} />;
  });

  switch (typeName) {
    case COMPONENT_IDENTIFIERS.Text:
      return <TextRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.Box:
      return <BoxRender {...node.props}>{children}</BoxRender>;
    case COMPONENT_IDENTIFIERS.LinkBox:
      return <LinkBoxRender {...node.props}>{children}</LinkBoxRender>;
    case COMPONENT_IDENTIFIERS.Container:
      return <ContainerRender {...node.props}>{children}</ContainerRender>;
    case COMPONENT_IDENTIFIERS.Button:
      return <ButtonRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.Image:
      return <ImageRender {...node.props} />;

    case COMPONENT_IDENTIFIERS.SectionContainer:
      return <SectionContainerRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.ProductSection:
      return <ProductSectionRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.CategoriesSection:
      return <CategoriesSectionRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.BrandsSection:
      return <BrandsSectionRender {...node.props} />;
    case COMPONENT_IDENTIFIERS.PromotionBanner:
      return (
        <PromotionBannerRender
          {...node.props}
          components={{
            Image: node?.linkedNodes?.Image ? (
              <UserNode
                data={data}
                node={data[node.linkedNodes.Image]}
                relevantIndex={relevantIndex}
              />
            ) : null,
            TextContainer: node?.linkedNodes?.TextContainer ? (
              <UserNode
                data={data}
                node={data[node.linkedNodes.TextContainer]}
                relevantIndex={relevantIndex}
              />
            ) : null,
          }}
        />
      );

    default:
      console.error('Unknown node: ', typeName);
      return process.env.NODE_ENV === 'production' ? null : (
        <div>Unknown node: {typeName}</div>
      );
  }
};

export default function NodeMapper({ layout }: { layout: EditorPageData }) {
  // pass Craft layput to the recursive component
  return <UserNode node={layout.ROOT} data={layout} relevantIndex={0} />;
}
