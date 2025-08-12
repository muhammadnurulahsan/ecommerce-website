'use client';
/* eslint-disable react/react-in-jsx-scope -- Unaware of jsxImportSource */
/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';
import { Typography } from '@/ui-kit/typography';
import { TextProps } from '.';
import { getStyleProps } from '@/components/editor/utils/styles';

export const TextRender = ({ text, responsiveStyles, ...props }: TextProps) => {
  return (
    <Typography
      {...(responsiveStyles && {
        css: css(getStyleProps(responsiveStyles)),
      })}
      {...props}
    >
      {text}
    </Typography>
  );
};
