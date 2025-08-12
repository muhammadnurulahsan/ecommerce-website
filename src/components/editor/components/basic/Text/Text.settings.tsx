import {
  ToolbarSelectInput,
  ToolbarTextInput,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import { TextProps } from '.';
import { DefaultSettings } from '../../settings/DefaultSettings';

const textPropKeys = {
  text: 'text' satisfies keyof TextProps,
  component: 'component' satisfies keyof TextProps,
};

const componentOptions: {
  label: string;
  value: TextProps['component'];
}[] = [
  {
    label: 'Heading 1',
    value: 'h1',
  },
  {
    label: 'Heading 2',
    value: 'h2',
  },
  {
    label: 'Heading 3',

    value: 'h3',
  },
  {
    label: 'Heading 4',
    value: 'h4',
  },
  {
    label: 'Heading 5',
    value: 'h5',
  },
  {
    label: 'Heading 6',
    value: 'h6',
  },
  {
    label: 'Paragraph (p)',
    value: 'p',
  },
  {
    label: 'Span (span)',
    value: 'span',
  },
];

const Settings = () => {
  return (
    <ToolbarSection
      title="Text"
      props={{
        component: 'component',
      }}
      value="text"
      getSummary={(props) => {
        return (
          componentOptions.find((option) => option.value === props?.component)
            ?.label || 'Text'
        );
      }}
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarTextInput label="Text" propKey={textPropKeys.text} />
      </ToolbarSectionItem>
      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          label="Element"
          propKey={textPropKeys.component}
          options={componentOptions}
        />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};

const TextSettings = () => {
  return <DefaultSettings before={Settings} />;
};

export default TextSettings;
