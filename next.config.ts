import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Optimize for serverless deployment
  serverExternalPackages: [],

  // Increase API timeout for Vercel (max 60s on Pro, 10s on Hobby)
  // This helps with external API calls to Binance/CoinDCX
  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  // Ensure proper transpilation
  transpilePackages: ['leaflet', 'react-chartjs-2', 'chart.js'],
};

export default nextConfig;
