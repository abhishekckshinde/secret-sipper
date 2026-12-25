import type { NextConfig } from 'next';

/**
 * Static export, as in portfolio-web. Every page is prerendered to HTML and
 * served by Cloudflare as assets; the only server code is the Worker in
 * worker/, which owns /api/* (wrangler.jsonc, run_worker_first).
 */
const nextConfig: NextConfig = {
  output: 'export',
  images: { unoptimized: true },
  trailingSlash: true,
  eslint: {
    // Lint is its own step; running it again here doubles the build time.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
