'use client';
import { Root } from '@radix-ui/react-accordion';
import { ComponentPropsWithoutRef } from 'react';

export const Accordion = (props: ComponentPropsWithoutRef<typeof Root>) => (
  <Root
    {...(props.type === 'single' && {
      collapsible: true,
    })}
    {...props}
  />
);
