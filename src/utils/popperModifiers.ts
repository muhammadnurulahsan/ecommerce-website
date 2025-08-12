/* eslint-disable @typescript-eslint/no-explicit-any */
import { PopperProps } from '@/ui-kit/tooltips';

export const sameWidthPopperModifer: Exclude<
  PopperProps['modifiers'],
  undefined
>[number] = {
  name: 'sameWidth', // https://codesandbox.io/s/bitter-sky-pe3z9?file=/src/index.js
  enabled: true,
  phase: 'beforeWrite',
  requires: ['computeStyles'],
  fn: ({ state }) => {
    state.styles.popper.width = `${state.rects.reference.width}px`;
  },
  effect: ({ state }) => {
    const reference = state.elements.reference as any;
    state.elements.popper.style.width = `${reference.offsetWidth}px`;
  },
};
