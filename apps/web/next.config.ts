import type { NextConfig } from "next";
import path from "path";

const nextConfig: NextConfig = {
  transpilePackages: [
    "@crackgenius/database",
    "@crackgenius/shared",
    "@crackgenius/eligibility-engine",
  ],
  experimental: {
    serverActions: {
      bodySizeLimit: "4mb",
    },
  },
  webpack: (config) => {
    config.resolve.alias = {
      ...config.resolve.alias,
      "@crackgenius/database": path.resolve(
        __dirname,
        "../../packages/database/src"
      ),
      "@crackgenius/shared": path.resolve(
        __dirname,
        "../../packages/shared/src"
      ),
      "@crackgenius/eligibility-engine": path.resolve(
        __dirname,
        "../../packages/eligibility-engine/src"
      ),
    };
    return config;
  },
};

export default nextConfig;
