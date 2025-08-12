'use client';
import { usePaginationFilters } from '@/hooks/pagination/usePaginationFilters';
import { PaginationKeys } from '@/types/pagination';
import { DropdownPagination } from '@/ui-kit/pagination';
import { createQueryString } from '@/utils/query';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';

export const SearchPagePagination = ({ total }: { total: number }) => {
  const { page, perPage } = usePaginationFilters(null);
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const { push } = useRouter();

  return (
    <div className="flex w-full justify-end">
      <div className="w-full">
        <DropdownPagination
          total={total}
          page={page}
          perPage={perPage}
          onPerPageChange={(perPage) => {
            push(
              createQueryString({
                name: 'perPage' satisfies PaginationKeys,
                searchParams,
                pathname,
                value: perPage.toString(),
              }),
            );
          }}
          onPageChange={(page) => {
            push(
              createQueryString({
                name: 'page' satisfies PaginationKeys,
                searchParams,
                pathname,
                value: page.toString(),
              }),
            );
          }}
        />
      </div>
    </div>
  );
};
