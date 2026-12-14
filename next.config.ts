import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Let the dev server answer requests that come in over Tailscale on this domain.
  allowedDevOrigins: ["ikufw.us", "*.ikufw.us"],
  env: {
    // Matches the behavior of `sanity dev` which sets styled-components to use the fastest way of inserting CSS rules in both dev and production. It's default behavior is to disable it in dev mode.
    SC_DISABLE_SPEEDY: "false",
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/**/**",
      },
    ],
  },
};

export default nextConfig;
