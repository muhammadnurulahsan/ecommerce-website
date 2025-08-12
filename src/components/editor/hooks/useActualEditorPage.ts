'use client';
import { useEditorPage } from '@/hooks/queries/editor/useEditorPage';

export const useActualEditorPageData = () => {
  return useEditorPage('/');
};
