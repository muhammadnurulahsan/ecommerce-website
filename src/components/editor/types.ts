import type { Node, UserComponent as CraftUserComponent } from '@craftjs/core';

export type EditorPageData = Record<string | 'ROOT', Node['data']>;

export type UserComponent<T> = CraftUserComponent<T> & {
  craft: CraftUserComponent<T>['craft'] & {
    related: {
      settings: React.ElementType;
    };
    custom: {
      displayName: string;
    };
  };
};

export interface StyleProperties {
  display?: 'flex' | 'block' | 'inline-block';
  flexDirection?: 'row' | 'row-reverse' | 'column' | 'column-reverse';
  alignItems?: 'start' | 'center' | 'end' | 'stretch' | 'baseline';
  justifyContent?:
    | 'flex-start'
    | 'center'
    | 'flex-end'
    | 'space-between'
    | 'space-around'
    | 'space-evenly';
  flex?: string;
  color?: string;

  padding?: [string, string, string, string];
  margin?: [string, string, string, string];
  gap?: [string, string];

  fontSize?: string;
  fontWeight?: string;
  textAlign?: 'left' | 'center' | 'right' | 'justify';

  width?: string;
  maxWidth?: string;
  minWidth?: string;
  height?: string;
  maxHeight?: string;
  minHeight?: string;

  borderRadius?: string;

  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down';
  backgroundColor?: string;
  backgroundImage?: string; // it might be an array

  overflow?: 'visible' | 'hidden' | 'scroll' | 'auto' | 'initial' | 'inherit';

  position?: 'relative' | 'absolute' | 'fixed' | 'sticky' | 'static';
}

export type ResponsiveStyleProps = {
  [key in DeviceValue]?: StyleProperties;
};

export type StylePropKey = keyof StyleProperties;
// export type Responsive

export interface DeviceBreakpoint {
  min: number; // min  might be used in the future for resizing
  previewWidth: number | null; // used when clicking on the device icon
  max: number | null; // this will be used for sx media queries - https://mui.com/material-ui/customization/breakpoints/#theme-breakpoints-down-key-media-query
  isDefault: boolean;
  key: DeviceValue;
}

export type DeviceValue = 'small' | 'medium' | 'large';
