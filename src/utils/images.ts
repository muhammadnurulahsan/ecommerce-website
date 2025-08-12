import { breakpoints } from '@/lib/theme/breakpoints';

export const getImageSizes = (
  sizes: Partial<Record<keyof (typeof breakpoints)['values'], string>> & {
    default: string;
  },
) => {
  return `${
    sizes.xs
      ? `(max-width: ${breakpoints.values.xs satisfies number}px) ${sizes.xs},`
      : ''
  }${
    sizes.sm
      ? `(max-width: ${breakpoints.values.sm satisfies number}px) ${sizes.sm},`
      : ''
  }${
    sizes.md
      ? `(max-width: ${breakpoints.values.md satisfies number}px) ${sizes.md},`
      : ''
  }${
    sizes.lg
      ? `(max-width: ${breakpoints.values.lg satisfies number}px) ${sizes.lg},`
      : ''
  }${
    sizes.xl
      ? `(max-width: ${breakpoints.values.xl satisfies number}px) ${sizes.xl},`
      : ''
  }${sizes.default}`.trim();
};
