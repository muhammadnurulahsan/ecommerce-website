import { breakpoints } from '@/lib/theme/breakpoints';
import { DeviceBreakpoint, DeviceValue } from '../types';

export const deviceBreakpoints: Record<DeviceValue, DeviceBreakpoint> = {
  small: {
    min: 0,
    isDefault: false,
    previewWidth: 400,
    max: breakpoints.values.sm - 1,
    key: 'small',
  },
  medium: {
    min: breakpoints.values.sm,
    isDefault: false,
    previewWidth: breakpoints.values.sm,
    max: breakpoints.values.md - 1,
    key: 'medium',
  },
  large: {
    min: breakpoints.values.md,
    isDefault: true,
    previewWidth: null, // no breakpoint for desktop, it's the default
    max: null,
    key: 'large',
  },
};

export const defaultDeviceBreakpoint: DeviceBreakpoint =
  deviceBreakpoints.large;
export const defaultDeviceBreakpointKey =
  'large' as const satisfies DeviceValue;
