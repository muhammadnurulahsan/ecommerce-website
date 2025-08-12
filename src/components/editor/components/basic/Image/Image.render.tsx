import NextImage from 'next/image';
import { ImageProps } from '.';
import { BoxRender } from '../Box/Box.render';

export const ImageRender = ({
  responsiveStyles,
  src,
  alt,
  objectFit,
}: ImageProps) => {
  if (!src) return null;

  return (
    <BoxRender
      responsiveStyles={responsiveStyles}
      style={{
        position: 'relative',
      }}
    >
      <NextImage
        src={src}
        alt={alt || ''}
        fill
        className="w-full"
        style={{ objectFit }}
      />
    </BoxRender>
  );
};
