'use client';
/* eslint-disable react/react-in-jsx-scope -- Unaware of jsxImportSource */
/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';
import type { BoxProps } from '.';
import { getStyleProps } from '@/components/editor/utils/styles';

export const BoxRender = ({
  children,
  responsiveStyles,
  component: Component = 'div',
  ...props
}: BoxProps) => {
  return (
    <Component css={css(getStyleProps(responsiveStyles || {}))} {...props}>
      {children}
    </Component>
  );
};
