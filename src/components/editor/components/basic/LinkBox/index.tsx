import { UserComponent } from '@/components/editor/types';
import Box, { BoxProps } from '../Box';
import { BoxSettings } from '../Box/Box.settings';

export type LinkBoxProps = BoxProps & {
  href?: string;
};

const LinkBox: UserComponent<LinkBoxProps> = ({ href, ...props }) => {
  return (
    <Box
      {...props}
      {...(href && {
        component: 'a',
        href,
        onClick: (e: MouseEvent) => e.preventDefault(),
      })}
    />
  );
};

LinkBox.craft = {
  related: {
    settings: BoxSettings,
  },
  custom: {
    displayName: 'Link Box',
  },
};

export default LinkBox;
