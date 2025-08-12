import routes from '@/constants/routes';
import { Brand } from '@/types/brand';
import Link from 'next/link';
import NextImage from 'next/image';
import { Skeleton } from '@/ui-kit/skeleton';
import { breakpoints } from '@/lib/theme/breakpoints';

const BrandCard = ({ brand }: { brand: Brand }) => {
  const name = brand?.name;
  return (
    <Link
      href={routes.SEARCH.INDEX({ brand: name })}
      className="cursor-pointer text-text-primary no-underline [&:hover>span]:text-primary-main"
    >
      <div className="mb-4 rounded-[10px] bg-[#F6F9FF]">
        <div className="relative h-[140px] w-full overflow-hidden rounded-[6px]">
          {brand?.image?.url ? (
            <NextImage
              src={brand?.image.url}
              fill
              alt={name}
              className="object-cover"
              sizes={`(max-width: ${
                breakpoints.values.md satisfies number
              }px) 50vw, 20vw`}
              quality={50}
            />
          ) : (
            <div className="flex h-[140px] w-full items-center justify-center bg-primary-main px-3 text-center text-2xl font-semibold text-white md:text-4xl">
              {name}
            </div>
          )}
        </div>
      </div>
      <span className={`text-center text-base  font-medium`}>{name}</span>
    </Link>
  );
};

export const BrandCardSkeleton = () => {
  return (
    <div className="flex flex-col gap-4">
      <div className="h-[140px] w-full">
        <Skeleton variant="rectangular" className="h-full w-full" />
      </div>
      <span className={`text-center text-base`}>
        <Skeleton variant="text" />
      </span>
    </div>
  );
};

export default BrandCard;
