import React, { useMemo } from 'react';
import { DefaultSettings } from '../../settings/DefaultSettings';
import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import {
  ToolbarCheckbox,
  ToolbarSelectInput,
  ToolbarTextInput,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import { ImageProps } from '.';

const Settings = () => {
  const imgPropKeys = useMemo(() => {
    return {
      src: 'src' satisfies keyof ImageProps,
      alt: 'alt' satisfies keyof ImageProps,
      objectFit: 'objectFit' satisfies keyof ImageProps,
      priority: 'priority' satisfies keyof ImageProps,
    };
  }, []);

  return (
    <ToolbarSection
      title="Image"
      props={null}
      value="image"
      getSummary={() => {
        return null;
      }}
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput
          propKey={imgPropKeys.src}
          label="Image URL"
          placeholder="Ex: https://placehold.co/600x400?text=Image"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput
          propKey={imgPropKeys.alt}
          label="Alt text"
          placeholder="Ex: Image"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          propKey={imgPropKeys.objectFit}
          label="Object Fit"
          options={[
            {
              label: 'Fill',
              value: 'fill',
            },
            {
              label: 'Contain',
              value: 'contain',
            },
            {
              label: 'Cover',
              value: 'cover',
            },
            {
              label: 'None',
              value: 'none',
            },
          ]}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarCheckbox
          propKey={imgPropKeys.priority}
          label="Prioritize loading"
        />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const ImageSettings = () => {
  return <DefaultSettings before={Settings} />;
};

export default ImageSettings;
