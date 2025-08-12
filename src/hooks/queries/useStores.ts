import useSWR from 'swr';
export const useStores = () => {
  const { data, error } = useSWR('/stores');

  return {
    stores: data,
    isLoading: !error && !data,
    isError: error,
  };
};
