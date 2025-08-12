import { EDITOR } from '@/constants/api';
import { axiosAPI } from '@/lib/axios';
import { Attachment } from '@/types/attachment';
import { EditorPage } from '@/types/editor';
import { PaginatedResponse } from '@/types/pagination';
import { CookieValueTypes } from 'cookies-next';

type UpdatePageEditorData = Partial<{
  title: string;
  path: string;
  content: string;
  unpublishedContent: string;
  status: 'published' | 'draft';
  start: Date | null;
  end: Date | null;
}>;

type GetEditorAssetsResponse = PaginatedResponse<
  {
    id: number;
    attachment: Attachment;
  }[]
>;

type GetEditorPageByPathResponse = EditorPage;

export const getEditorAssets = async () => {
  const { data } = await axiosAPI.get<GetEditorAssetsResponse>(
    `${EDITOR.ASSETS.LIST satisfies string}?limit=100`,
  );

  return data;
};

export const uploadEditorAsset = async (file: File) => {
  const { data } = await axiosAPI.postForm(EDITOR.ASSETS.CREATE, {
    image: file,
  });

  return data;
};

export const deleteEditorAsset = async (id: number) => {
  const { data } = await axiosAPI.delete(EDITOR.ASSETS.DELETE(id));
  return data;
};

export const getEditorPageByPath = async ({
  path,
  token,
}: {
  path: string;
  token?: CookieValueTypes;
}) => {
  const { data } = await axiosAPI.get<GetEditorPageByPathResponse>(
    EDITOR.PAGES.ONE_BY_PATH(path),
    {
      headers: token
        ? {
            Authorization: `Bearer ${token}`,
          }
        : {},
    },
  );

  return data;
};

export const updateEditorPage = async (
  id: number,
  data: UpdatePageEditorData,
) => {
  const res = await axiosAPI.patch<{ message: string }>(
    EDITOR.PAGES.UPDATE(id),
    data,
  );
  return res.data;
};

export const saveAndPublishEditorPage = async (id: number, content: string) => {
  return await updateEditorPage(id, {
    status: 'published',
    unpublishedContent: content,
    content,
  });
};
