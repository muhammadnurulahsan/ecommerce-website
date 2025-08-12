import { getPaginationFilters } from '@/utils/pagination';
import { useSearchParams } from 'next/navigation';

interface usePaginationFiltersProps {
  defaultPage?: number;
  defaultPerPage?: number;
}

export const usePaginationFilters = (
  props: usePaginationFiltersProps | null,
) => {
  const query = useSearchParams();

  const q = query.get('q') ?? '';
  const { page, perPage, limit, offset } = getPaginationFilters(query, props);

  return { q, page, perPage, limit, offset };
};
