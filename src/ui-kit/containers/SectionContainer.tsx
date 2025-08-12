import Link from 'next/link';
import { Button } from '@/ui-kit/buttons';
import { ElementType, HTMLAttributes, ReactNode, forwardRef } from 'react';
import { cx } from 'cva';
import { ArrowUpRight } from '@phosphor-icons/react/dist/ssr';
import { Typography } from '../typography';

export interface SectionContainerProps {
  title?: string;
  viewAll?: string;
  children: ReactNode;
  slotProps?: {
    title?: HTMLAttributes<HTMLElement>;
  };
  slots?: {
    title?: ElementType;
  };
}

export const SectionContainer = forwardRef<
  HTMLDivElement,
  SectionContainerProps
>(({ title, children, viewAll, slotProps, slots }, ref) => {
  const TitleComponent = slots?.title || Typography;
  // const ButtonComponent = slots?.button ? slots?.button : Button;

  return (
    <div className="flex flex-col gap-6" ref={ref}>
      {title && (
        <div className="flex flex-row items-end justify-between">
          <TitleComponent
            {...slotProps?.title}
            component={'h3'}
            className={cx(
              'm-0 p-0 !text-xl/[33.6px] font-semibold text-text-primary no-underline md:!text-3xl/[48px]',
              viewAll && 'hover:text-primary-main',
              slotProps?.title?.className,
            )}
            {...(viewAll && {
              href: viewAll,
              component: Link,
            })}
            text={title}
          >
            {title}
          </TitleComponent>
          {viewAll && (
            <Button
              href={viewAll}
              endIcon={<ArrowUpRight size={18} weight="bold" />}
              className={`p-0`}
            >
              View All
            </Button>
          )}
        </div>
      )}
      {children}
    </div>
  );
});

SectionContainer.displayName = 'SectionContainer';
