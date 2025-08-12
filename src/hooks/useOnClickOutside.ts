import { RefObject, useEffect } from 'react';
import { useFrame } from 'react-frame-component';

type Handler = (event: MouseEvent) => void;

export function useOnClickOutside<T extends HTMLElement = HTMLElement>(
  ref: RefObject<T>,
  handler: Handler,
  mouseEvent: 'mousedown' | 'mouseup' = 'mousedown',
): void {
  const { window, document } = useFrame();
  useEffect(() => {
    if (typeof window === 'undefined') return;
    const handleClickOutside = (event: MouseEvent) => {
      const el = ref?.current;

      // Do nothing if clicking ref's element or descendent elements
      if (!el || el.contains(event.target as Node)) {
        return;
      }

      handler(event);
    };

    document?.addEventListener(mouseEvent, handleClickOutside);

    return () => {
      document?.removeEventListener(mouseEvent, handleClickOutside);
    };
  }, [window, document, handler, mouseEvent, ref]);
}
