'use client';
/* eslint-disable react/react-in-jsx-scope -- Unaware of jsxImportSource */
/** @jsxImportSource @emotion/react */
import { css } from '@emotion/react';
import { useEditor, useNode } from '@craftjs/core';
import { Plus } from '@phosphor-icons/react';
import { BoxSettings } from './Box.settings';
import { Box as MuiBox } from '@mui/material';
import { ResponsiveStyleProps, UserComponent } from '@/components/editor/types';
import { getStyleProps } from '@/components/editor/utils/styles';
import { defaultDeviceBreakpointKey } from '@/components/editor/constants/breakpoints';

export interface BoxStyleProps {
  responsiveStyles?: ResponsiveStyleProps;
}

export interface BoxProps extends BoxStyleProps {
  children?: React.ReactNode;
  component?: React.ElementType;
  style?: React.CSSProperties;
}

export const boxDefaultProps: BoxProps = {
  responsiveStyles: {
    [defaultDeviceBreakpointKey]: {
      fontWeight: '400',
      fontSize: '16px',
    },
    small: {},
    medium: {},
  },
};

const Box: UserComponent<BoxProps> = ({
  children,
  responsiveStyles,
  component,
  style,
  ...props
}) => {
  const {
    connectors: { drag, connect },
  } = useNode();
  const { enabled } = useEditor((state) => {
    return {
      enabled: state.options.enabled,
    };
  });

  return (
    <MuiBox
      css={css(
        getStyleProps({
          ...responsiveStyles,
          ...(Boolean(!children && enabled) &&
            ({
              large: {
                padding: ['32px', '0px', '32px', '0px'],
              },
            } satisfies ResponsiveStyleProps)),
        }),
      )}
      component={component || 'div'}
      ref={(ref: HTMLElement) => ref && connect(drag(ref))}
      style={style}
      {...props}
    >
      {children}
      {!children && enabled && (
        <div className="flex items-center justify-center">
          <div className="flex select-none items-center gap-1 bg-primary-main p-2 font-semibold text-white">
            <Plus />
            Drag components here
          </div>
        </div>
      )}
    </MuiBox>
  );
};

Box.craft = {
  props: boxDefaultProps,
  custom: {
    displayName: 'Box',
  },
  related: {
    settings: BoxSettings,
  },
};

export default Box;
