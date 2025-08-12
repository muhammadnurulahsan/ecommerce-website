import { usePathname, useRouter } from 'next/navigation';

export const useBackButton = ({
  backUrl,
  mode = 'before-last',
}: {
  backUrl?: string;
  mode?: 'history' | 'before-last';
}) => {
  const pathname = usePathname();
  const { back } = useRouter();
  const url = backUrl || pathname.slice(0, pathname.lastIndexOf('/')) + '/';

  return {
    href: mode === 'history' ? undefined : url,
    onClick: mode === 'history' ? () => back() : undefined,
    isLink: mode === 'history' ? false : true,
  };
};
