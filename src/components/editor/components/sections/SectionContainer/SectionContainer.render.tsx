import { SectionContainer } from '@/ui-kit/containers';
import { TextRender } from '../../basic/Text/Text.render';
import { type SectionContainerProps } from '.';

export const SectionContainerRender = ({
  children,
  text,
  ...props
}: SectionContainerProps) => {
  return (
    <SectionContainer
      slots={{
        // button: Button,
        title: TextRender,
      }}
      title={text}
      {...props}
    >
      {children}
    </SectionContainer>
  );
};
