/** @type {import('next').NextConfig} */
const noindexPaths = ['/pos', '/inventory', '/reports', '/live', '/account', '/api'];

const nextConfig = {
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'images.unsplash.com',
        pathname: '/**',
      },
      {
        protocol: 'https',
        hostname: 'lh3.googleusercontent.com',
        pathname: '/**',
      },
    ],
  },
  async headers() {
    return noindexPaths.map((prefix) => ({
      source: `${prefix}/:path*`,
      headers: [
        {
          key: 'X-Robots-Tag',
          value: 'noindex, nofollow',
        },
      ],
    }));
  },
};

export default nextConfig;

