/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    // Printify serves product mockups from its own image hosts.
    remotePatterns: [
      { protocol: "https", hostname: "**.printify.com" },
    ],
  },
};

export default nextConfig;
