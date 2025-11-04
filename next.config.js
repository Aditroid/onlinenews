/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: '**', // Allow all domains
      },
    ],
  },
  // Enable server actions (if needed)
  experimental: {
    serverActions: true,
  },
  // Optional: Enable output file tracing for better performance
  output: 'standalone',
}

module.exports = nextConfig