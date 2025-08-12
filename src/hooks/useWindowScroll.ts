import { useCallback, useLayoutEffect, useState } from 'react';

export const useWindowScroll = () => {
  const [state, setState] = useState<{
    x: number | null;
    y: number | null;
  }>({
    x: null,
    y: null,
  });

  const scrollTo = useCallback((options?: ScrollToOptions) => {
    window.scrollTo(options);
  }, []);

  useLayoutEffect(() => {
    const handleScroll = () => {
      setState({ x: window.scrollX, y: window.scrollY });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  return [state, scrollTo] as const;
};
