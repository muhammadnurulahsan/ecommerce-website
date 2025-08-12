/* eslint-disable @typescript-eslint/no-explicit-any */
import { usePathname, useRouter } from 'next/navigation';
import queryString from 'query-string';
import { useCallback } from 'react';

export const useRouteReplace = () => {
  const { replace: routerReplace, push: routerPush } = useRouter();
  const pathname = usePathname();

  const replace = useCallback(
    (queryParams: Record<string, any>) => {
      routerReplace(`${pathname}?${queryString.stringify(queryParams)}`);
    },
    [routerReplace, pathname],
  );

  const push = useCallback(
    (queryParams: Record<string, any>) => {
      routerPush(`${pathname}?${queryString.stringify(queryParams)}`);
    },
    [routerPush, pathname],
  );

  return { replace, push };
};
