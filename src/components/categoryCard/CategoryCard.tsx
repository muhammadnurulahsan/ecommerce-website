import Link from 'next/link';
import NextImage from 'next/image';
import { Category } from '@/types/categories';
import routes from '@/constants/routes';
import { breakpoints } from '@/lib/theme/breakpoints';
import { ArrowRight } from '@phosphor-icons/react/dist/ssr';
import { Skeleton } from '@/ui-kit/skeleton';
import { Typography } from '@/ui-kit/typography';

interface CategoryCardProps {
  category: Category;
  // size?: 'small' | 'medium';
  // bold?: boolean;
  catalog?: boolean;
  priority?: boolean;
}

export const CategoryCard = ({
  // size = 'small',
  // bold,
  category: { id, name, image, slug },
  catalog,
  priority,
}: CategoryCardProps) => {
  return (
    <Link
      href={
        catalog ? routes.CATALOG.INFO(slug, id) : routes.CATEGORIES.INFO(name)
      }
      className="group block overflow-hidden rounded-lg text-text-primary no-underline shadow-[0px_5px_14px_0px_rgba(183,190,205,0.25)] transition-shadow duration-300 hover:shadow-[0px_2px_14px_0px_rgba(183,190,205,0.50)]"
    >
      <div className="relative h-[140px] w-full">
        <NextImage
          src={image?.url || ''}
          fill
          alt={name}
          className="object-cover"
          priority={priority}
          sizes={`(max-width: ${
            breakpoints.values.md satisfies number
          }px) 50vw, 20vw`}
          quality={50}
        />
      </div>
      <div
        // className={`w-full p-6 ${bold ? 'font-semibold' : 'font-normal'} ${
        //   size === 'small' ? 'text-base' : 'text-sm md:text-base'
        // }`}
        className={
          'flex items-center justify-between px-4 py-4 text-sm/normal font-semibold md:p-6 md:text-lg/normal'
        }
      >
        <Typography noWrap variant="inherit" component="span">
          {name}
        </Typography>

        <ArrowRight
          size={18}
          weight="bold"
          className="transition-transform duration-300 group-hover:translate-x-1"
        />
      </div>
    </Link>
  );
};

CategoryCard.Skeleton = function CategoryCardSkeleton() {
  //   {
  //   size,
  // }: Pick<CategoryCardProps, 'size'>
  return <Skeleton className="h-[193px] md:h-[215px]" variant="rounded" />;
};

export default CategoryCard;
