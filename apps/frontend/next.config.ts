import type { NextConfig } from 'next';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  transpilePackages: ['@wellness/shared-types', '@wellness/shared-utils']
};

export default nextConfig;