export const DOMAINS: Record<
  'MAIN' | 'CANADA' | 'UK',
  { url: URL; lang: string; currency: string; topLevel: string }
> = {
  MAIN: {
    url: new URL('https://www.onlylatest.com'),
    lang: 'en',
    currency: 'USD',
    topLevel: 'com',
  },

  CANADA: {
    url: new URL('https://www.onlylatest.ca'),
    lang: 'en-CA',
    currency: 'CAD',
    topLevel: 'ca',
  },
  UK: {
    url: new URL('https://www.onlylatest.uk'),
    lang: 'en-UK',
    currency: 'GBP',
    topLevel: 'uk',
  },
};
