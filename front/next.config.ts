import type { NextConfig } from "next";

const SECURITY_HEADERS = [
  // Prevent clickjacking
  { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
  // Prevent MIME-type sniffing
  { key: 'X-Content-Type-Options', value: 'nosniff' },
  // XSS protection for older browsers
  { key: 'X-XSS-Protection', value: '1; mode=block' },
  // Referrer policy — sends full URL to same-origin, only origin to external (analytics + privacy)
  { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
  // Minimal permissions policy
  { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
];

const nextConfig: NextConfig = {
  output: 'standalone',

  images: {
    // Serve AVIF first (50% smaller than WebP), WebP as fallback
    formats: ['image/avif', 'image/webp'],
    remotePatterns: [
      { protocol: 'https', hostname: '*.digitaloceanspaces.com' },
      { protocol: 'https', hostname: 'api.zoomos.by' },
      { protocol: 'https', hostname: 'imgproxy.onliner.by' },
      { protocol: 'https', hostname: 'content.onliner.by' },
    ],
  },

  async headers() {
    return [
      {
        source: '/(.*)',
        headers: SECURITY_HEADERS,
      },
      // Long-term caching for static assets (fonts, icons, images in /public)
      {
        source: '/fonts/(.*)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=31536000, immutable' },
        ],
      },
      {
        source: '/(favicon\\.ico|icon-.*\\.png|og-image\\.jpg)',
        headers: [
          { key: 'Cache-Control', value: 'public, max-age=86400, stale-while-revalidate=604800' },
        ],
      },
    ];
  },

  async redirects() {
    return [
      // Force canonical: redirect www → non-www
      {
        source: '/:path*',
        has: [{ type: 'host', value: 'www.technohaos.by' }],
        destination: 'https://technohaos.by/:path*',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
