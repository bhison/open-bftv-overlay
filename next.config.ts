import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  devIndicators: false,
  // Disable strict mode if needed (for socket.io compatibility)
  reactStrictMode: false,
  // Set base path for serving under /overlay path
  basePath: '/overlay',
  // Ensure assets are served correctly
  assetPrefix: '/overlay',
};

export default nextConfig;
