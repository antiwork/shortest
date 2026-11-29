import { initOpenNextCloudflareForDev } from "@opennextjs/cloudflare";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    // ppr: true,
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "img.clerk.com",
        port: "",
      },
    ],
  },
  transpilePackages: ["@clerk/nextjs"],
};

export default nextConfig;

// Gives `next dev` the bindings from wrangler.jsonc (a local D1 database), so
// getCloudflareContext() works in development too.
initOpenNextCloudflareForDev();
