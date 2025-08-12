import { UserComponent } from '@/components/editor/types';
import { BoxStyleProps } from '../Box';
import NextImage from 'next/image';
import ImageSettings from './Image.settings';
import { useAssetsManagerContext } from '@/components/editor/context/assetsManagerContext';
import LinkBox from '../LinkBox';
import { defaultDeviceBreakpointKey } from '@/components/editor/constants/breakpoints';

export interface ImageProps extends BoxStyleProps {
  src?: string;
  alt?: string;
  objectFit?: 'fill' | 'contain' | 'cover' | 'none' | 'scale-down';
  priority?: boolean;
}

const Image: UserComponent<ImageProps> = ({
  responsiveStyles,
  src,
  objectFit,
  alt,
  priority,
}) => {
  const { onOpen } = useAssetsManagerContext();

  return (
    <LinkBox
      responsiveStyles={responsiveStyles}
      style={{
        position: 'relative',
      }}
    >
      <NextImage
        src={src || 'https://placehold.co/600x400?text=Image'}
        alt={alt || ''}
        fill
        className="w-full"
        style={{ objectFit }}
        onDoubleClick={() => {
          onOpen('src' satisfies keyof ImageProps);
        }}
        priority={priority}
      />
    </LinkBox>
  );
};

Image.craft = {
  props: {
    src: '',
    alt: '',
    responsiveStyles: {
      [defaultDeviceBreakpointKey]: {
        height: '200px',
        width: '200px',
        padding: undefined,
        position: 'relative',
      },
    },

    objectFit: 'fill',
  },
  related: {
    settings: ImageSettings,
  },
  custom: {
    displayName: 'Image',
  },
};

export default Image;
