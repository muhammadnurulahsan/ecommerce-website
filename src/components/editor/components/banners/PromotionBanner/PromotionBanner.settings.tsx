import React from 'react';
import { DefaultSettings } from '../../settings/DefaultSettings';
import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import { ToolbarSelectInput } from '@/components/editor/ui/toolbar/ToolbarInput';
import { PromotionBannerProps } from '.';

const Settings = () => {
  return (
    <ToolbarSection
      title="Promotion Banner"
      value="promotion-banner"
      props={null}
      getSummary={() => null}
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          label="Image Position"
          propKey={'imagePosition' satisfies keyof PromotionBannerProps}
          options={
            [
              {
                label: 'Left',
                value: 'left',
              },
              {
                label: 'Right',
                value: 'right',
              },
            ] satisfies {
              label: string;
              value: PromotionBannerProps['imagePosition'];
            }[]
          }
        />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const PromotionBannerSettings = () => {
  return <DefaultSettings before={Settings} />;
};

export default PromotionBannerSettings;
