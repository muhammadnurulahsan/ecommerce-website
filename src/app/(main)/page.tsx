import { cache } from 'react';
import { getEditorPageByPath } from '@/services/API/editor';
import { EditorPageData } from '@/components/editor/types';
import { decompressEditor } from '@/components/editor/utils';
import NodeMapper from '@/components/editor/ssr/NodeMapper';
import { ConditionalWrapper, CustomContainer } from '@/ui-kit/containers';
import PromotionsCarousel from '@/components/carousel/PromotionsCarousel';
import { getPromotions } from '@/services/API/promotions';

export const revalidate = 300; // 5 minutes

export const metadata = {
  alternates: {
    canonical: '/',
  },
};

const getData = cache(async () => {
  const page = await getEditorPageByPath({ path: '/' });
  const promotions = await getPromotions();
  const pageData: EditorPageData = JSON.parse(
    await decompressEditor(page.content),
  );

  return {
    pageData,
    promotions: promotions.filter((p) => p.showOnHomepage),
  };
});

const Main = async () => {
  try {
    const { pageData, promotions } = await getData();

    return (
      <ConditionalWrapper
        condition={!!promotions.length}
        wrapper={(c) => (
          <div className="mt-4 md:mt-8">
            <CustomContainer>
              <PromotionsCarousel promotions={promotions} />
            </CustomContainer>
            {c}
          </div>
        )}
      >
        <NodeMapper layout={pageData} />
      </ConditionalWrapper>
    );
  } catch (error) {
    console.error(`Error while fetching data for the main page: ${error}`);
    return null;
  }
};

export default Main;
