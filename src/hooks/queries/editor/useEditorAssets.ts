import { EDITOR } from '@/constants/api';
import { getEditorAssets } from '@/services/API/editor';
import useSWR from 'swr';

export const useEditorAssets = (opts?: { active: boolean }) => {
  const { data, error } = useSWR(
    opts?.active === false ? null : EDITOR.ASSETS.LIST,
    () => getEditorAssets(),
  );

  return {
    data,
    isLoading: data === undefined && !error,
    isError: error,
  };
};
