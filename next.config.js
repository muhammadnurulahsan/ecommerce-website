// eslint-disable-next-line
const bundleAnalyzer =
  ({ enabled = true, openAnalyzer, analyzerMode } = {}) =>
  (nextConfig = {}) => {
    return Object.assign({}, nextConfig, {
      webpack(config, options) {
        if (enabled) {
          const { BundleAnalyzerPlugin } = require('webpack-bundle-analyzer');
          config.plugins.push(
            new BundleAnalyzerPlugin({
              analyzerMode: analyzerMode || 'static',
              openAnalyzer,
              generateStatsFile: true,
              reportFilename: !options.nextRuntime
                ? `./analyze/client.html`
                : `../${options.nextRuntime === 'nodejs' ? '../' : ''}analyze/${
                    options.nextRuntime
                  }.html`,
            }),
          );
        }

        if (typeof nextConfig.webpack === 'function') {
          return nextConfig.webpack(config, options);
        }
        return config;
      },
    });
  };

const withBundleAnalyzer = bundleAnalyzer({
  enabled: process.env.ANALYZE === 'true',
});

// const isDev = process.env.NODE_ENV === 'development';

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  output: 'standalone',
  webpack: (config) => {
    // https://github.com/vercel/next.js/issues/49334#issuecomment-1577848112
    config.externals.push({
      'utf-8-validate': 'commonjs utf-8-validate',
      bufferutil: 'commonjs bufferutil',
    });
    config.externals.push('jsdom'); // https://github.com/kkomelin/isomorphic-dompurify/issues/54#issuecomment-1658969485

    return config;
  },
  experimental: {
    optimizePackageImports: [
      '@phosphor-icons/react',
      '@phosphor-icons/react/dist/ssr',
    ],
  },
  modularizeImports: {
    '@/ui-kit/?(((\\w*)?/?)*)': {
      transform: '@/ui-kit/{{matches.[1]}}/{{member}}',
      skipDefaultConversion: true,
    },
  },
  headers: async () => {
    return [
      {
        source: '/:path*',
        headers: [
          {
            key: 'X-Frame-Options',
            value: 'SAMEORIGIN',
          },
          {
            key: 'X-Content-Type-Options',
            value: 'nosniff',
          },
          {
            key: 'Referrer-Policy',
            value: 'strict-origin-when-cross-origin',
          },
          {
            key: 'Strict-Transport-Security',
            value: 'max-age=31536000; includeSubDomains; preload',
          },
        ],
      },
    ];
  },
  redirects: async () => {
    return [
      {
        source: '/sell-with-only-latest',
        destination: '/selling',
        permanent: true,
      },
    ];
  },
  images: {
    remotePatterns: [
      {
        hostname: process.env.IMAGES_CLOUDFRONT_HOST,
        protocol: 'https',
      },
      {
        hostname: 'loremflickr.com',
      },
      {
        hostname: 'deni1tnpk6sgd.cloudfront.net',
      },
    ],
  },
};

module.exports = withBundleAnalyzer(nextConfig);
