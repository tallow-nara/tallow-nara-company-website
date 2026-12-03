import type { NextConfig } from "next";

const storageUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;

const config: NextConfig = {
  poweredByHeader: false,
  experimental: { inlineCss: true },
  images: {
    remotePatterns: storageUrl ? [new URL("/storage/v1/object/public/catalog-media/**", storageUrl)] : [],
    formats: ["image/webp"],
    qualities: [75],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440],
    imageSizes: [32, 64, 96, 128, 192, 256],
  },
};
export default config;
