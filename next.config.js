/** @type {import('next').NextConfig} */
const nextConfig = {
  typescript: { ignoreBuildErrors: false },
  images: {
    formats: ["image/avif", "image/webp"],
    // Next 16 allows only 75 by default; the editorial bands ask for 55.
    qualities: [55, 75],
  },
  // Temporary (307): the page is coming back once it is built from collected job data.
  async redirects() {
    return [{ source: "/research", destination: "/skills", permanent: false }];
  },
  env: {
    NEXT_PUBLIC_API_URL: process.env.NEXT_PUBLIC_API_URL || "https://marketforge-backend.up.railway.app",
  },
};

module.exports = nextConfig;
