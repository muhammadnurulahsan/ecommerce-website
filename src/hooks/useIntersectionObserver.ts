/* eslint-disable @typescript-eslint/no-explicit-any */
import { useState, useCallback, RefCallback, useRef } from 'react';

export function useIntersectionObserver<T extends boolean = false>(
  options: IntersectionObserverInit = {},
  {
    multiple,
  }: {
    multiple?: T;
  },
) {
  const { threshold = 1, root = null, rootMargin = '0%' } = options;
  // const ref = useRef<(T extends true ? HTMLElement[] : HTMLElement) | null>(
  //   null,
  // );
  const previousObserver = useRef<IntersectionObserver | null>(null);

  const [entry, setEntry] = useState<
    | (T extends true ? IntersectionObserverEntry[] : IntersectionObserverEntry)
    | null
  >(null);

  const customRef = useCallback<
    RefCallback<T extends true ? HTMLElement[] : HTMLElement>
  >(
    (node) => {
      if (previousObserver.current) {
        previousObserver.current.disconnect();
        previousObserver.current = null;
      }

      if (!node || typeof window.IntersectionObserver === 'undefined') return;

      const observer = new IntersectionObserver(
        (entries) => {
          if (multiple) {
            setEntry(entries satisfies IntersectionObserverEntry[] as any);
          } else {
            setEntry(entries[0] satisfies IntersectionObserverEntry as any);
          }
        },
        { threshold, root, rootMargin },
      );

      if (Array.isArray(node)) {
        node.forEach((n) => observer.observe(n));
      } else {
        observer.observe(node);
      }

      previousObserver.current = observer;
    },
    [threshold, root, rootMargin, multiple],
  );

  // useEffect(() => {
  //   const node = ref?.current;
  //
  //   if (!node || typeof window.IntersectionObserver === 'undefined') {
  //     return;
  //   }
  //
  //   const observer = new IntersectionObserver(
  //     (entries) => {
  //
  //     },
  //     {
  //       threshold,
  //       root,
  //       rootMargin,
  //     },
  //   );
  //
  //   return () => {
  //     setEntry(null);
  //     observer.disconnect();
  //   };
  // }, [threshold, root, rootMargin, multiple]);

  return [customRef, entry] as const;
}
