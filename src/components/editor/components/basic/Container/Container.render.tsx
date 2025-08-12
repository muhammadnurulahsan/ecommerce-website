import { CustomContainer } from '@/ui-kit/containers';
import { ContainerProps } from '../Container';
import { BoxRender } from '../Box/Box.render';

export const ContainerRender = ({ children, ...props }: ContainerProps) => {
  return (
    <CustomContainer>
      <BoxRender {...props}>{children}</BoxRender>
    </CustomContainer>
  );
};
