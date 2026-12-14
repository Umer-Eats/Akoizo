import type { NextConfig } from 'next';
// A baseline policy that blocks plugins, <base> hijacking, foreign form posts and framing without
// restricting scripts: the theme bootstrap and JSON-LD are inline, and Firebase sign-in uses popups.
const csp = (frameAncestors: string) =>
  `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors ${frameAncestors}; upgrade-insecure-requests`;
const config: NextConfig = {
  reactStrictMode: true,
  agentRules: false,
  devIndicators: false,
  turbopack: { root: process.cwd() },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          { key: 'X-Frame-Options', value: 'DENY' },
          { key: 'Content-Security-Policy', value: csp("'none'") },
          { key: 'Strict-Transport-Security', value: 'max-age=63072000; includeSubDomains' },
          // Attendance check-in is the only feature that needs a device sensor.
          {
            key: 'Permissions-Policy',
            value:
              'geolocation=(self), camera=(), microphone=(), payment=(), usb=(), browsing-topics=()',
          },
          { key: 'Cross-Origin-Opener-Policy', value: 'same-origin-allow-popups' },
        ],
      },
      {
        source: '/rules/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp("'self'") },
        ],
      },
      {
        source: '/practice/:path*',
        headers: [
          { key: 'X-Frame-Options', value: 'SAMEORIGIN' },
          { key: 'Content-Security-Policy', value: csp("'self'") },
        ],
      },
    ];
  },
};
export default config;
