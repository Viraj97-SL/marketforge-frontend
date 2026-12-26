/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16 allows only 75 by default; the editorial bands ask for 55.
    qualities: [55, 75],
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "https://marketforge-backend.up.railway.app",
  },
};

module.exports = nextConfig;
