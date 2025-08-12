import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import {
  ToolbarCheckbox,
  ToolbarSelectInput,
  ToolbarTextInput,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import { ButtonProps } from '.';
import { DefaultSettings } from '../../settings/DefaultSettings';

const btnPropKeys: Record<
  'text' | 'href' | 'variant' | 'fullWidth',
  keyof ButtonProps
> = {
  text: 'text',
  href: 'href',
  variant: 'variant',
  fullWidth: 'fullWidth',
} as const;

const variantOptions: { label: string; value: ButtonProps['variant'] | '' }[] =
  [
    {
      label: 'Default',
      value: '',
    },
    {
      label: 'Contained',
      value: 'contained',
    },
    {
      label: 'Outlined',
      value: 'outlined',
    },
    {
      label: 'Text',
      value: 'text',
    },
    {
      label: 'Banner Black',
      value: 'banner-black',
    },
    {
      label: 'Banner White',
      value: 'banner-white',
    },
  ];

const Settings = () => {
  return (
    <ToolbarSection
      title="Button"
      props={null}
      value="button"
      getSummary={() => {
        return null;
      }}
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput label="Text" propKey={btnPropKeys.text} />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput
          label="Url"
          propKey={btnPropKeys.href}
          placeholder="Ex: /about-us"
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          label="Variant"
          propKey={btnPropKeys.variant}
          options={variantOptions}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarCheckbox label="Full Width" propKey={btnPropKeys.fullWidth} />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const ButtonSettings = () => {
  return <DefaultSettings before={Settings} />;
};

export default ButtonSettings;
