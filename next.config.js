/** @type {import('next').NextConfig} */
const nextConfig = {
  basePath: "/auth",
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com"
      }
    ]
  }
};
module.exports = nextConfig;