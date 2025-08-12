'use client';
import { removeContentEditableSpecialChars } from '@/components/editor/utils';
import { useOnClickOutside } from '@/hooks/useOnClickOutside';
import { useNode } from '@craftjs/core';
import { ReactNode, useRef, useState } from 'react';
import ContentEditable from 'react-contenteditable';
import Box, { BoxStyleProps } from '../Box';
import { UserComponent } from '@/components/editor/types';
import TextSettings from './Text.settings';

export interface TextProps extends BoxStyleProps {
  text?: string;
  component?: 'h1' | 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'p' | 'span';
  // INFO: Using children throws an error
  // If some parent component tries to use this component, the parent will need to accept this text prop
}

const textDefaultProps: TextProps = {
  component: 'p',

  text: 'Write your text here',
};

const Text: UserComponent<TextProps> = ({
  text,
  // children,
  responsiveStyles,
  component,
  ...props
}) => {
  const {
    actions: { setProp },
  } = useNode();
  const [editing, setEditing] = useState(false);

  const nameDOM = useRef(null);
  useOnClickOutside(nameDOM, () => {
    setEditing(false);
  });

  if (props as typeof props & { children: ReactNode }) {
    delete (props as typeof props & { children: ReactNode }).children;
  }

  return (
    <Box responsiveStyles={responsiveStyles}>
      <ContentEditable
        html={text || ''}
        onChange={(e) =>
          setProp((props: TextProps) => {
            props.text = removeContentEditableSpecialChars(e.target.value);
          }, 1000)
        }
        innerRef={nameDOM}
        tagName={component}
        style={{
          margin: 0,
          padding: 0,
          fontSize: 'inherit',
        }}
        disabled={!editing}
        onDoubleClick={() => setEditing(true)}
        {...props}
      />
    </Box>
  );
};

Text.craft = {
  props: textDefaultProps,
  related: {
    settings: TextSettings,
  },
  custom: {
    displayName: 'Text',
  },
};

export default Text;
