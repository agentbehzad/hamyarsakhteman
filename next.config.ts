import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  /* config options here */
  typescript: {
    ignoreBuildErrors: true,
  },
  reactStrictMode: false,
  // Hide the floating Next.js dev-tools indicator (overlaps RTL content and
  // emits a Radix DialogContent a11y warning in dev). Dev-only noise.
  devIndicators: false,
};

export default nextConfig;
