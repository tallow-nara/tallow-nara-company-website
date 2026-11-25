/** @type {import('next').NextConfig} */
const config = {
  poweredByHeader: false,
  experimental: { inlineCss: true },
  images: {
    formats: ["image/webp"],
    qualities: [75],
    deviceSizes: [360, 480, 640, 750, 828, 1080, 1200, 1440],
    imageSizes: [32, 64, 96, 128, 192, 256],
  },
};
export default config;
