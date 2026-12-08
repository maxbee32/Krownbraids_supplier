import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  poweredByHeader: false,

  images: {
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "8085",
        pathname: "/uploads/**",
      },
      {
        protocol: "http",
        hostname: "krownbraids-supplier-service",
        port: "8085",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api-dev.krownventures.com",
        pathname: "/supservice/uploads/**",
      },
      {
        protocol: "https",
        hostname: "api-dev.krownventures.com",
        pathname: "/supservice/api/v1/auth/**",
      },
    ],
  },
};

export default nextConfig;
