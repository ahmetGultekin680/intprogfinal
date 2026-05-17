/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
  serverExternalPackages: ['mysql2', 'amqplib', 'bcryptjs'],
  images: {
    remotePatterns: []
  }
}

module.exports = nextConfig

