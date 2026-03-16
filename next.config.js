/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    domains: ['images.unsplash.com'],
  },
  transpilePackages: ['remotion', '@remotion/player'],
}

module.exports = nextConfig
