import { PaginationKeys } from '@/types/pagination';

export const getPaginationCount = ({
  total,
  perPage,
  page,
}: {
  total: number;
  perPage: number;
  page: number;
}) => {
  const count = Math.ceil(total / perPage);
  const offsetStart = (page - 1) * perPage + 1;
  const offsetEnd = Math.min(page * perPage, total);

  return {
    count,
    offsetStart,
    offsetEnd,
  };
};

export const getPaginationFilters = (
  searchParams: URLSearchParams,
  defaults: {
    defaultPage?: number;
    defaultPerPage?: number;
  } | null,
): {
  page: number;
  perPage: number;
  limit: number;
  offset: number;
} => {
  const defaultPage = defaults?.defaultPage ?? 1;
  const defaultPerPage = defaults?.defaultPerPage ?? 10;

  let page = searchParams.get('page' satisfies PaginationKeys) ?? defaultPage;
  let perPage =
    searchParams.get('perPage' satisfies PaginationKeys) ?? defaultPerPage;

  page = Number(page);
  perPage = Number(perPage);

  if (page < 1) {
    page = defaultPage;
  }

  return { page, perPage, limit: perPage, offset: (page - 1) * perPage };
};
