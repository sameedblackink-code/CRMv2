import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  basePath: '/digicrm',
  trailingSlash: true,
  reactStrictMode: true,
  images: {
    domains: ['localhost', 'github.com', 'res.cloudinary.com'],
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  typescript: {
    ignoreBuildErrors: true,
  },
};


export default nextConfig;
