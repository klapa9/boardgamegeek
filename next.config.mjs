/** @type {import('next').NextConfig} */
const nextConfig = {
  async redirects() {
    return [{ source: '/sign-in', destination: '/signin', permanent: false }];
  },
  async headers() {
    return ['/api/:path*', '/s/:path*', '/uitnodiging/:path*', '/gast/:path*', '/spelavond', '/spelavonden', '/collectie', '/planning', '/spelkeuze', '/games', '/admin/:path*', '/signin/:path*', '/signup/:path*', '/sign-in/:path*', '/bgg'].map(source => ({
      source, headers: [
        { key: 'Cache-Control', value: 'private, no-store, max-age=0' },
        { key: 'Referrer-Policy', value: 'no-referrer' },
        { key: 'X-Robots-Tag', value: 'noindex, nofollow' }
      ]
    }));
  },
  images: {
    remotePatterns: [
      { protocol: 'https', hostname: 'cf.geekdo-images.com' },
      { protocol: 'https', hostname: 'cf.geekdo-static.com' }
    ]
  }
};
export default nextConfig;
