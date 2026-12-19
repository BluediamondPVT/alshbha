import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  images: {
    formats: ["image/avif", "image/webp"],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "pub-5896f390a7464ef195888850ff39e2d6.r2.dev",
      },
      {
        protocol: "https",
        hostname: "*.r2.dev",
      },
      {
        protocol: "https",
        hostname: "ecommercephotographyindia.com",
      },
      {
        protocol: "https",
        hostname: "imagescdn.tasva.com",
      },
      {
        protocol: "https",
        hostname: "rohitkamra.com",
      },
      {
        protocol: "https",
        hostname: "juliuscaptures.com.au",
      },
      {
        protocol: "https",
        hostname: "www.laganwedding.com",
      },
      {
        protocol: "https",
        hostname: "brahaan.com",
      },
      {
        protocol: "https",
        hostname: "assets.myntassets.com",
      },
      {
        protocol: "https",
        hostname: "royaltag.com.pk",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
};

export default nextConfig;
