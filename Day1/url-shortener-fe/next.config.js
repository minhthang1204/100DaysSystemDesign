/** @type {import('next').NextConfig} */
const nextConfig = {
  // Cần cho Docker multi-stage — copy minimal runtime
  output: 'standalone',

  // Proxy API calls đến BE — tránh CORS khi dev
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${process.env.NEXT_PUBLIC_API_URL}/:path*`,
      },
    ]
  },
}

module.exports = nextConfig
