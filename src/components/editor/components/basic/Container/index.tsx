import { CustomContainer } from '@/ui-kit/containers';
import Box, { boxDefaultProps, BoxProps } from '../Box';
import { BoxSettings } from '../Box/Box.settings';
import { UserComponent } from '@/components/editor/types';

export type ContainerProps = BoxProps;

const Container: UserComponent<ContainerProps> = ({ children, ...props }) => {
  return (
    <CustomContainer>
      <Box {...props}>{children}</Box>
    </CustomContainer>
  );
};

Container.craft = {
  props: boxDefaultProps,
  related: {
    settings: BoxSettings,
  },
  custom: {
    displayName: 'Container',
  },
};

export default Container;
