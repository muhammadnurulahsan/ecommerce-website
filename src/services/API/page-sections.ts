import { requestAPI } from '@/lib/request';
import { PageFooter, PageSection } from '@/types/page-section';

export const getPageSections = async () => {
  const data = await requestAPI.get('/sections').json<PageSection[]>();
  return data;
};

export const getPageSection = async (id: number) => {
  const data = await requestAPI.get(`/sections/${id}`).json<PageSection>();
  return data;
};

export const getPageFooter = async () => {
  const data = await requestAPI
    .get('/sections/footer', {
      next: { revalidate: 300 },
    })
    .json<PageFooter>();

  return data;
};
