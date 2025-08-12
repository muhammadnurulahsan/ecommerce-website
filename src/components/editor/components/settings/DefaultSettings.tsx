import {
  ToolbarColorInput,
  ToolbarDimensionInput,
  ToolbarSelectInput,
  ToolbarToggleGroup,
} from '@/components/editor/ui/toolbar/ToolbarInput';
import {
  ToolbarSection,
  ToolbarSectionItem,
} from '@/components/editor/ui/toolbar/ToolbarSection';
import {
  AlignCenterHorizontalSimple,
  AlignLeftSimple,
  AlignRightSimple,
  ArrowsInLineHorizontal,
  ArrowsOutLineHorizontal,
  Columns,
  DotsThreeOutline,
  DotsThreeVertical,
  TextAlignCenter,
  TextAlignLeft,
  TextAlignRight,
} from '@phosphor-icons/react';
import { BoxProps } from '../basic/Box';
import { useEditor, useNode } from '@craftjs/core';
import { ElementType, Fragment, createElement, useMemo } from 'react';
import { DeviceValue } from '../../types';
import { useDeviceManagerContext } from '../../context/deviceManagerContext';
import {
  getResponsiveStyleKeyFromProps,
  getResponsiveStyleKeyFromStyles,
} from '../../utils';
import { get } from '@/utils/specific/get';
import { unset } from '@/utils/specific/unset';
import { set } from '@/utils/specific/set';

const weightNames = [
  {
    label: 'Thin',
    value: '100',
  },
  {
    label: 'Extra Light',
    value: '200',
  },
  {
    label: 'Light',
    value: '300',
  },
  {
    label: 'Regular',
    value: '400',
  },
  {
    label: 'Medium',
    value: '500',
  },
  {
    label: 'Semi Bold',
    value: '600',
  },
  {
    label: 'Bold',
    value: '700',
  },
  {
    label: 'Extra Bold',
    value: '800',
  },
  {
    label: 'Black',
    value: '900',
  },
];

const getPropKeys = (breakpoint: DeviceValue) => ({
  height: getResponsiveStyleKeyFromProps(breakpoint, 'height'),
  minHeight: getResponsiveStyleKeyFromProps(breakpoint, 'minHeight'),
  maxHeight: getResponsiveStyleKeyFromProps(breakpoint, 'maxHeight'),
  width: getResponsiveStyleKeyFromProps(breakpoint, 'width'),
  minWidth: getResponsiveStyleKeyFromProps(breakpoint, 'minWidth'),
  maxWidth: getResponsiveStyleKeyFromProps(breakpoint, 'maxWidth'),
  padding: getResponsiveStyleKeyFromProps(breakpoint, 'padding'),
  margin: getResponsiveStyleKeyFromProps(breakpoint, 'margin'),
  fontSize: getResponsiveStyleKeyFromProps(breakpoint, 'fontSize'),
  fontWeight: getResponsiveStyleKeyFromProps(breakpoint, 'fontWeight'),
  textAlign: getResponsiveStyleKeyFromProps(breakpoint, 'textAlign'),

  display: getResponsiveStyleKeyFromProps(breakpoint, 'display'),
  flexDirection: getResponsiveStyleKeyFromProps(breakpoint, 'flexDirection'),
  alignItems: getResponsiveStyleKeyFromProps(breakpoint, 'alignItems'),
  justifyContent: getResponsiveStyleKeyFromProps(breakpoint, 'justifyContent'),
  gap: getResponsiveStyleKeyFromProps(breakpoint, 'gap'),

  borderRadius: getResponsiveStyleKeyFromProps(breakpoint, 'borderRadius'),
  color: getResponsiveStyleKeyFromProps(breakpoint, 'color'),
  backgroundColor: getResponsiveStyleKeyFromProps(
    breakpoint,
    'backgroundColor',
  ),
});

export const DefaultSettings = ({
  before,
  after,
}: {
  before?: ElementType;
  after?: ElementType;
}) => {
  const { breakpoint } = useDeviceManagerContext();

  const propKeys = useMemo(() => getPropKeys(breakpoint.key), [breakpoint.key]);

  return (
    <>
      {before && createElement(before)}
      <Fragment
        key={breakpoint.key} // INFO: Make sure it re-renders when breakpoint changes, DO NOT REMOVE
      >
        <ToolbarSection
          value="dimensions"
          title="Dimensions"
          props={{
            height: propKeys.height,
            width: propKeys.width,
          }}
          getSummary={(props) => {
            const width = props?.width;
            const height = props?.height;
            return `${width || 'auto'} x ${height || 'auto'}`;
          }}
        >
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Width"
              placeholder="auto"
              propKey={propKeys.width}
            />
          </ToolbarSectionItem>
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Height"
              placeholder="auto"
              propKey={propKeys.height}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Max Width"
              placeholder="auto"
              propKey={propKeys.maxWidth}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Max Height"
              placeholder="auto"
              propKey={propKeys.maxHeight}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Min Width"
              placeholder="auto"
              propKey={propKeys.minWidth}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Min Height"
              placeholder="auto"
              propKey={propKeys.minHeight}
            />
          </ToolbarSectionItem>
        </ToolbarSection>
        <ToolbarSection
          value="padding"
          title="Padding"
          props={{
            padding: propKeys.padding,
          }}
          getSummary={(data) => {
            const padding = data?.['padding'];
            if (!Array.isArray(padding)) {
              return '0px 0px 0px 0px';
            }

            return `${padding[0] || '0px'} ${padding[1] || '0px'} ${
              padding[2] || '0px'
            } ${padding[3] || '0px'}`;
          }}
        >
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Top"
              placeholder="0"
              propKey={propKeys.padding}
              index={0}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Right"
              placeholder="0"
              propKey={propKeys.padding}
              index={1}
            />
          </ToolbarSectionItem>
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Bottom"
              placeholder="0"
              propKey={propKeys.padding}
              index={2}
            />
          </ToolbarSectionItem>
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Left"
              placeholder="0"
              propKey={propKeys.padding}
              index={3}
            />
          </ToolbarSectionItem>
        </ToolbarSection>

        <ToolbarSection
          value="margin"
          title="Margin"
          props={{
            margin: propKeys.margin,
          }}
          getSummary={(props) => {
            const margin = props?.['margin'];
            if (!Array.isArray(margin)) {
              return '0px 0px 0px 0px';
            }

            return `${margin[0] || '0px'} ${margin[1] || '0px'} ${
              margin[2] || '0px'
            } ${margin[3] || '0px'}`;
          }}
        >
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Top"
              placeholder="0"
              propKey={propKeys.margin}
              index={0}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Right"
              placeholder="0"
              propKey={propKeys.margin}
              index={1}
            />
          </ToolbarSectionItem>
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Bottom"
              placeholder="0"
              propKey={propKeys.margin}
              index={2}
            />
          </ToolbarSectionItem>
          <ToolbarSectionItem>
            <ToolbarDimensionInput
              label="Left"
              placeholder="0"
              propKey={propKeys.margin}
              index={3}
            />
          </ToolbarSectionItem>
        </ToolbarSection>

        <ToolbarSection
          value="typography"
          title="Typography"
          props={{
            fontSize: propKeys.fontSize,
            fontWeight: propKeys.fontWeight,
            textAlign: propKeys.textAlign,
          }}
          getSummary={(props) => {
            const fontSize = props?.['fontSize'];
            const fontWeight = props?.['fontWeight'];
            const weight = fontWeight ? Number(fontWeight) : null;

            const weightName = weightNames.find(
              (w) => Number(w.value) === weight,
            )?.label;

            return `${fontSize || '14px'} ${weightName || 'Regular'}`;
          }}
        >
          <ToolbarSectionItem fullWidth>
            <ToolbarDimensionInput
              label="Font Size"
              placeholder="16px"
              propKey={propKeys.fontSize}
              allowedUnits={['px']}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarColorInput
              label="Color"
              propKey={propKeys.color}
              placeholder="currentColor"
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarSelectInput
              propKey={propKeys.fontWeight}
              label="Font Weight"
              options={weightNames}
            />
          </ToolbarSectionItem>

          <ToolbarSectionItem>
            <ToolbarToggleGroup
              propKey={propKeys.textAlign}
              label="Text Align"
              type="single"
              options={[
                {
                  label: 'Left',
                  value: 'left',
                  icon: <TextAlignLeft size={20} />,
                },
                {
                  label: 'Center',
                  value: 'center',
                  icon: <TextAlignCenter size={20} />,
                },
                {
                  label: 'Right',
                  value: 'right',
                  icon: <TextAlignRight size={20} />,
                },
              ]}
            />
          </ToolbarSectionItem>
        </ToolbarSection>

        <LayoutSection />

        <ToolbarSection
          value="borders"
          title="Borders"
          props={null}
          getSummary={() => {
            return null;
          }}
        >
          <ToolbarSectionItem fullWidth>
            <ToolbarDimensionInput
              label="Border Radius"
              placeholder="0"
              propKey={propKeys.borderRadius}
            />
          </ToolbarSectionItem>
        </ToolbarSection>

        <ToolbarSection
          value="background"
          title="Background"
          props={{}}
          getSummary={() => {
            return null;
          }}
        >
          <ToolbarSectionItem fullWidth>
            <ToolbarColorInput
              label="Background Color"
              placeholder="transparent"
              propKey={propKeys.backgroundColor}
            />
          </ToolbarSectionItem>
        </ToolbarSection>
      </Fragment>
      {after && createElement(after)}
    </>
  );
};

const LayoutSection = () => {
  const { styles, id } = useNode((node) => {
    const props = node.data.props as BoxProps;
    return {
      styles: props?.responsiveStyles,
    };
  });
  const {
    actions: { setProp },
    descendants,
  } = useEditor((_, query) => {
    return {
      descendants: query
        .node(id)
        .descendants()
        .map((d) => query.node(d).get()),
    };
  });

  const { breakpoint } = useDeviceManagerContext();
  const propKeys = useMemo(() => getPropKeys(breakpoint.key), [breakpoint.key]);

  const childValue = useMemo<'column' | 'stack' | 'vstack' | ''>(() => {
    const display = styles
      ? get(styles, getResponsiveStyleKeyFromStyles(breakpoint.key, 'display'))
      : undefined;
    const flexDirection = styles
      ? get(
          styles,
          getResponsiveStyleKeyFromStyles(breakpoint.key, 'flexDirection'),
        )
      : undefined;

    if (display === 'flex' && flexDirection === 'column') {
      return 'vstack';
    } else if (
      display === 'flex' &&
      flexDirection === 'row' &&
      descendants.length > 0 &&
      descendants.every((n) => {
        return (
          get(
            n.data.props as BoxProps,
            getResponsiveStyleKeyFromProps(breakpoint.key, 'flex'),
          ) === '1'
        );
      })
    ) {
      return 'column';
    } else if (display === 'flex' && flexDirection === 'row') {
      return 'stack';
    }

    return '';
  }, [breakpoint, descendants, styles]);

  return (
    <ToolbarSection
      value="layout"
      title="Layout"
      props={{
        display: propKeys.display,
      }}
      key={`${breakpoint.key}-layout`}
      getSummary={(props) => {
        const display = props?.['display'];
        if (childValue === 'column') {
          return 'Columns';
        }
        if (childValue === 'stack') {
          return 'Horizontal';
        }

        if (childValue === 'vstack') {
          return 'Vertical';
        }

        if (display === 'block') {
          return `Block`;
        }

        if (display === 'flex') {
          return `Flex`;
        }

        if (display === 'none') {
          return 'Hidden';
        }
      }}
    >
      <ToolbarSectionItem fullWidth>
        <ToolbarSelectInput
          label="Display"
          propKey={propKeys.display}
          options={[
            {
              label: 'Block',
              value: 'block',
            },
            {
              label: 'Flex',
              value: 'flex',
            },
            {
              label: 'None',
              value: 'none',
            },
          ]}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarToggleGroup
          label="Child Layout"
          type="single"
          value={childValue}
          onValueChange={(v) => {
            const flex = getResponsiveStyleKeyFromProps(breakpoint.key, 'flex');
            const display = getResponsiveStyleKeyFromProps(
              breakpoint.key,
              'display',
            );
            const flexDirection = getResponsiveStyleKeyFromProps(
              breakpoint.key,
              'flexDirection',
            );

            const removeChildrenFlex = () => {
              descendants.forEach((descendant) => {
                setProp(descendant.id, (props: BoxProps) => {
                  unset(props, flex);
                });
              });
            };

            if (v === 'column') {
              descendants.forEach((descendant) => {
                setProp(descendant.id, (props: BoxProps) => {
                  set(props, flex, '1');
                });
              });
              setProp(id, (props: BoxProps) => {
                set(props, display, 'flex');
                set(props, flexDirection, 'row');
              });
            } else if (v === 'stack') {
              setProp(id, (props: BoxProps) => {
                set(props, display, 'flex');
                set(props, flexDirection, 'row');
              });
              removeChildrenFlex();
            } else if (v === 'vstack') {
              setProp(id, (props: BoxProps) => {
                set(props, display, 'flex');
                set(props, flexDirection, 'column');
              });
              removeChildrenFlex();
            } else {
              setProp(id, (props: BoxProps) => {
                unset(props, display);
                unset(props, flexDirection);
              });

              removeChildrenFlex();
            }
          }}
          options={[
            {
              label: 'Columns',
              value: 'column',
              icon: <Columns size={20} />,
              disabled: descendants.length === 0,
            },
            {
              label: 'Horizontal',
              value: 'stack',
              icon: <DotsThreeOutline size={20} />,
            },
            {
              label: 'Vertical',
              value: 'vstack',
              icon: <DotsThreeVertical size={20} />,
            },
          ]}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarToggleGroup
          propKey={propKeys.alignItems}
          label="Align Items"
          type="single"
          disabled={!childValue}
          options={[
            {
              label: 'Start',
              value: 'start',
              icon: <AlignLeftSimple size={20} />,
            },
            {
              label: 'Center',
              value: 'center',
              icon: <AlignCenterHorizontalSimple size={20} />,
            },
            {
              label: 'End',
              value: 'end',
              icon: <AlignRightSimple size={20} />,
            },
          ]}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem fullWidth>
        <ToolbarToggleGroup
          propKey={propKeys.justifyContent}
          label="Justify Content"
          type="single"
          disabled={!childValue}
          options={[
            {
              label: 'Start',
              value: 'start',
              icon: <AlignLeftSimple size={20} />,
            },
            {
              label: 'Center',
              value: 'center',
              icon: <AlignCenterHorizontalSimple size={20} />,
            },
            {
              label: 'End',
              value: 'end',
              icon: <AlignRightSimple size={20} />,
            },
            {
              label: 'Space Between',
              value: 'space-between',
              icon: <ArrowsOutLineHorizontal size={20} />,
            },
            {
              label: 'Space Around',
              value: 'space-around',
              icon: <ArrowsInLineHorizontal size={20} />,
            },
          ]}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarDimensionInput
          propKey={propKeys.gap}
          label="Row Spacing"
          index={0}
          allowedUnits={['px']}
        />
      </ToolbarSectionItem>

      <ToolbarSectionItem>
        <ToolbarDimensionInput
          propKey={propKeys.gap}
          label="Column Spacing"
          index={1}
          allowedUnits={['px']}
        />
      </ToolbarSectionItem>
    </ToolbarSection>
  );
};
