import {
  Desktop,
  DeviceMobile,
  DeviceTablet,
  Icon,
} from '@phosphor-icons/react';
import { ReactNode, createContext, useMemo, useState, useContext } from 'react';
import { DeviceValue, DeviceBreakpoint } from '../types';
import {
  defaultDeviceBreakpoint,
  deviceBreakpoints,
} from '../constants/breakpoints';

interface DeviceManagerContextValue {
  device: DeviceValue;
  setDevice: (device: DeviceValue) => void;
  breakpoint: DeviceBreakpoint;
}

const defaultContextValue: DeviceManagerContextValue = {
  device: 'large',
  setDevice: () => null,
  breakpoint: defaultDeviceBreakpoint,
};

export const DeviceManagerContext =
  createContext<DeviceManagerContextValue>(defaultContextValue);

export const devices: {
  label: string;
  icon: Icon;
  value: DeviceValue;
  breakpoint: DeviceBreakpoint;
}[] = [
  {
    label: 'Mobile',
    icon: DeviceMobile,
    value: 'small',
    breakpoint: deviceBreakpoints.small,
  },
  {
    label: 'Tablet',
    icon: DeviceTablet,
    value: 'medium',
    breakpoint: deviceBreakpoints.medium,
  },
  {
    label: 'Desktop',
    icon: Desktop,
    value: 'large',
    breakpoint: deviceBreakpoints.large,
  },
];

export const useDeviceManagerContext = () => useContext(DeviceManagerContext);

export const DeviceManagerProvider = ({
  children,
}: {
  children: ReactNode;
}) => {
  const [device, setDevice] = useState<DeviceValue>(defaultContextValue.device);

  const breakpoint = useMemo(() => {
    return (
      devices.find((d) => d.value === device)?.breakpoint ||
      defaultDeviceBreakpoint
    );
  }, [device]);

  return (
    <DeviceManagerContext.Provider
      value={{
        device,
        setDevice,
        breakpoint,
      }}
    >
      {children}
    </DeviceManagerContext.Provider>
  );
};
