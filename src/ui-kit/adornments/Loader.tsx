import { ComponentProps } from 'react';
import { CircleNotch } from '@phosphor-icons/react/dist/ssr';

export const Loader = (
  props: Omit<ComponentProps<typeof CircleNotch>, 'className'>,
) => <CircleNotch size={18} className={'animate-spin'} {...props} />;
