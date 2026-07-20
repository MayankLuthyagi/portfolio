import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  serverExternalPackages: [],

  experimental: {
    serverActions: {
      bodySizeLimit: '2mb',
    },
  },

  transpilePackages: ['leaflet', 'react-chartjs-2', 'chart.js'],
};

export default nextConfig;
