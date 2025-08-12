import type { BoxStyleProps } from '../components/basic/Box';
import type { ResponsiveStyleProps, DeviceValue } from '../types';
import { deviceBreakpoints } from '../constants/breakpoints';
import { CSSInterpolation } from '@emotion/serialize';

export const getStyleProps = (
  styles: ResponsiveStyleProps,
): CSSInterpolation => {
  if (!styles) return {};

  let result: CSSInterpolation = {};

  const convertStyles = (
    key: DeviceValue,
    styles: Required<BoxStyleProps>['responsiveStyles'],
  ) => {
    const props = styles[key];
    const breakpoint = deviceBreakpoints[key];

    if (!breakpoint) return;

    const padding = props?.padding
      ? `${props.padding[0] || '0px'} ${props.padding[1] || '0px'} ${
          props.padding[2] || '0px'
        } ${props.padding[3] || '0px'}`
      : undefined;

    const margin = props?.margin
      ? `${props.margin[0] || '0px'} ${props.margin[1] || '0px'} ${
          props.margin[2] || '0px'
        } ${props.margin[3] || '0px'}`
      : undefined;

    const gap = props?.gap
      ? `${props.gap[0] || '0px'} ${props.gap[1] || '0px'}`
      : undefined;

    const properties: CSSInterpolation = {
      display: props?.display,
      flexDirection: props?.flexDirection,
      alignItems: props?.alignItems,
      justifyContent: props?.justifyContent,
      borderRadius: props?.borderRadius,
      flex: props?.flex,
      objectFit: props?.objectFit,
      backgroundColor: props?.backgroundColor,
      padding,
      margin,
      gap,
      fontSize: props?.fontSize,
      fontWeight: props?.fontWeight,
      width: props?.width,
      height: props?.height,
      minWidth: props?.minWidth,
      maxWidth: props?.maxWidth,
      minHeight: props?.minHeight,
      maxHeight: props?.maxHeight,
      textAlign: props?.textAlign,
      overflow: props?.overflow,
      color: props?.color,
      position: props?.position,
    };

    return breakpoint.isDefault
      ? properties
      : {
          [`@media (max-width: ${
            (breakpoint.max ? breakpoint.max : breakpoint.min) satisfies number
          }px)`]: properties,
        };
  };

  // INFO: Make sure  the order has to be
  // large or default -> medium -> small
  // if medium is after small, it will be overwritten
  if (styles.large) {
    result = {
      ...result,
      ...convertStyles('large', styles),
    };
  }

  if (styles.medium) {
    result = {
      ...result,
      ...convertStyles('medium', styles),
    };
  }

  if (styles.small) {
    result = {
      ...result,
      ...convertStyles('small', styles),
    };
  }

  return result;
};
