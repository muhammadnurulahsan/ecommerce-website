import { decompressEditor } from '@/components/editor/utils';
import { EDITOR } from '@/constants/api';
import { getEditorPageByPath } from '@/services/API/editor';
import useSWR from 'swr';

export const useEditorPage = (
  path: string,
  ops?: {
    active?: boolean;
  },
) => {
  const { data, isLoading, error, mutate } = useSWR(
    ops?.active === false ? null : getUseEditorPageKey(path),
    async () => {
      const data = await getEditorPageByPath({
        path,
      });

      return {
        ...data,
        decompressedUnpublishedContent: (await decompressEditor(
          data.unpublishedContent,
        )) satisfies string,
      };
    },
  );

  return {
    page: data,
    isLoading,
    isError: error,
    mutate,
  };
};

export const getUseEditorPageKey = (path: string) => {
  return EDITOR.PAGES.ONE_BY_PATH(path);
};
