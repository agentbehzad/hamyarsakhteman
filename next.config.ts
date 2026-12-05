import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  // Phase 4 C3: `typescript.ignoreBuildErrors` removed — `bunx tsc --noEmit`
  // is clean (0 errors), so type errors must now fail the build again.
  reactStrictMode: false,
  // Hide the floating Next.js dev-tools indicator (overlaps RTL content and
  // emits a Radix DialogContent a11y warning in dev). Dev-only noise.
  devIndicators: false,
};

export default nextConfig;
