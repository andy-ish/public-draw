import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "true";

const nextConfig: NextConfig = {
  output: staticExport ? "export" : undefined,
  devIndicators: false,
  experimental: {
    agentFeedback: true,
  },
  cacheComponents: !staticExport,
  partialPrefetching: !staticExport,
};

export default nextConfig;
