import { roboto } from '@/lib/theme/font';
import './globals.css';
import { headers } from 'next/headers';
import { Metadata, Viewport } from 'next';
import { DOMAINS } from '@/constants/domains';
import { getPathName, getTopLevelDomain } from '@/utils/ssr';
import Analytics from '@/components/analytics/Analytics';
import { Suspense } from 'react';

function getData() {
  const headersList = headers();

  return {
    topLevelDomain: getTopLevelDomain(headersList),
    pathname: getPathName(headersList),
  };
}

export async function generateMetadata(): Promise<Metadata> {
  const { topLevelDomain, pathname } = getData();

  let metadataBase: URL = DOMAINS.MAIN.url;

  if (topLevelDomain === DOMAINS.MAIN.topLevel) {
    metadataBase = DOMAINS.MAIN.url;
  } else if (topLevelDomain === DOMAINS.CANADA.topLevel) {
    metadataBase = DOMAINS.CANADA.url;
  } else if (topLevelDomain === DOMAINS.UK.topLevel) {
    metadataBase = DOMAINS.UK.url;
  }

  const title = 'Only Latest';
  const description =
    'Connecting buyers and sellers seamlessly with intuitive design, powerful search, transparent ratings, and secure transactions.';

  const metadata: Metadata = {
    title: {
      template: '%s | Only Latest',
      default: title,
    },
    description,
    metadataBase, // Metadata base is required so the opengraph-image and twitter-image tags are generated correctly
    openGraph: {
      title,
      description,
      type: 'website',
    },
    twitter: {
      title,
      description,
    },
  };

  if (pathname) {
    metadata.alternates = {
      canonical: pathname,
    };
  }

  return metadata;
}

export const viewport: Viewport = {
  // already added by next.js by default https://nextjs.org/docs/app/api-reference/functions/generate-viewport#width-initialscale-and-maximumscale
  width: 'device-width',
  initialScale: 1,
  maximumScale: 1, // Fix for iOS 10
};

export default async function Layout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={roboto.variable}>
      <body className={roboto.className} id="__next">
        {children}
        <Suspense>
          <Analytics />
        </Suspense>
      </body>
    </html>
  );
}
