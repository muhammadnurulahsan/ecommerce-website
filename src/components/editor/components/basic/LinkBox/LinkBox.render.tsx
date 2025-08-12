import { LinkBoxProps } from '.';
import { BoxRender } from '../Box/Box.render';

export const LinkBoxRender = ({ href, ...props }: LinkBoxProps) => {
  return (
    <BoxRender
      {...props}
      {...(href && {
        component: 'a',
        href,
      })}
    />
  );
};
