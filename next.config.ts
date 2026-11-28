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
  // Leave postgres.js unbundled so the Cloudflare (OpenNext) build resolves
  // its `workerd` export, which connects through `cloudflare:sockets`.
  serverExternalPackages: ["postgres"],
};

export default nextConfig;
