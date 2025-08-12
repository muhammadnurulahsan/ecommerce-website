'use client';
import { VariantProps, cva } from 'cva';
import NextImage, { ImageProps } from 'next/image';
import {
  HTMLAttributes,
  ReactNode,
  forwardRef,
  useEffect,
  useState,
} from 'react';
import styles from './Avatar.module.css';
import { User } from '@phosphor-icons/react/dist/ssr';

const avatarVariants = cva(styles.base, {
  variants: {
    variant: {
      rounded: styles.round,
      circle: styles.circle,
      square: styles.square,
    },
    showFallback: {
      true: styles.showFallback,
    },
  },
  defaultVariants: {
    variant: 'circle',
  },
});

export interface AvatarProps
  extends Omit<HTMLAttributes<HTMLDivElement>, 'children'>,
    Omit<VariantProps<typeof avatarVariants>, 'showFallback'> {
  src?: string;
  alt?: string;
  fallback?: ReactNode;
  imgProps?: Omit<ImageProps, 'src' | 'alt'>;
}

// https://github.com/mui/material-ui/blob/1cc0f891e317309b577948699ef0453a56551f19/packages/mui-material/src/Avatar/Avatar.js#L93
function useLoaded({ src }: Pick<AvatarProps, 'src'>) {
  const [loaded, setLoaded] = useState<'error' | 'loaded' | false>(false);

  useEffect(() => {
    if (!src /* && !srcSet */) {
      return undefined;
    }

    setLoaded(false);

    let active = true;
    const image = new Image();

    image.onload = () => {
      if (!active) {
        return;
      }

      setLoaded('loaded');
    };
    image.onerror = () => {
      if (!active) {
        return;
      }
      setLoaded('error');
    };
    // image.crossOrigin = crossOrigin;
    // image.referrerPolicy = referrerPolicy;
    image.src = src;
    // if (srcSet) {
    //   image.srcset = srcSet;
    // }

    return () => {
      active = false;
    };
  }, [/* crossOrigin, referrerPolicy, */ src /* , srcSet */]);

  return loaded;
}

export const Avatar = forwardRef<HTMLDivElement, AvatarProps>(function Avatar(
  { src, alt, variant, className, fallback, imgProps, ...props },
  ref,
) {
  const loaded = useLoaded({ src });
  const hasImg = !!src;
  const hasImgNotFailing = hasImg && loaded !== 'error';

  const showFallback = !hasImgNotFailing;

  return (
    <div
      {...props}
      ref={ref}
      className={avatarVariants({
        variant,
        className,
        showFallback,
      })}
    >
      {showFallback && alt && alt.charAt(0)}
      {Boolean(showFallback && !alt) && (fallback || <User size={18} />)}
      {!showFallback && (
        <NextImage
          alt={alt || ''}
          src={src || ''}
          fill
          className="object-cover"
          {...imgProps}
        />
      )}
    </div>
  );
});
