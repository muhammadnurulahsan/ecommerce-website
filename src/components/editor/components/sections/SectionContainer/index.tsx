'use client';
import {
  SectionContainer as UISectionContainer,
  SectionContainerProps as UISectionContainerProps,
} from '@/ui-kit/containers';
import Text, { TextProps } from '../../basic/Text';
import { useNode } from '@craftjs/core';
import { UserComponent } from '@/components/editor/types';

export type SectionContainerProps = UISectionContainerProps &
  Pick<TextProps, 'text'>;

export const sectionContainerDefaultProps: Omit<
  SectionContainerProps,
  'children'
> = {
  text: 'Title',
};

const SectionContainer: UserComponent<SectionContainerProps> = ({
  children,
  text,
  ...props
}) => {
  const {
    connectors: { connect },
  } = useNode();
  return (
    <div ref={(ref) => ref && connect(ref)}>
      <UISectionContainer
        {...props}
        slots={{
          // button: Button,
          title: Text,
        }}
        title={text}
      >
        {children}
      </UISectionContainer>
    </div>
  );
};

SectionContainer.craft = {
  props: sectionContainerDefaultProps,
  related: {
    settings: () => null,
  },
  custom: {
    displayName: 'Section Container',
  },
};

export default SectionContainer;
