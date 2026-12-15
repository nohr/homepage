import type { NextConfig } from "next";
import { readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * Each model's real size as X-File-Size. Hosts serve the models compressed
 * without a Content-Length, and three.js's loader reads this header instead,
 * which lets the loading screen show real download progress.
 */
function modelSizeHeaders() {
  const dir = join(process.cwd(), "public", "models");
  return readdirSync(dir)
    .filter((name) => name.endsWith(".pcd"))
    .map((name) => ({
      // Escape characters that route patterns treat as special (e.g. "+").
      source: `/models/${name.replace(/[+*?(){}:\\]/g, "\\$&")}`,
      headers: [
        { key: "X-File-Size", value: String(statSync(join(dir, name)).size) },
      ],
    }));
}

const nextConfig: NextConfig = {
  // Let the dev server answer requests that come in over Tailscale (ikufw.us,
  // and the HTTPS .ts.net name that phones need for motion sensors).
  allowedDevOrigins: ["ikufw.us", "*.ikufw.us", "buster.tailae1d96.ts.net"],
  env: {
    // Matches the behavior of `sanity dev` which sets styled-components to use the fastest way of inserting CSS rules in both dev and production. It's default behavior is to disable it in dev mode.
    SC_DISABLE_SPEEDY: "false",
  },
  async headers() {
    return modelSizeHeaders();
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "cdn.sanity.io",
        port: "",
        pathname: "/**/**",
      },
      // Video projects' thumbnails (see sanity/lib/vimeo.ts).
      { protocol: "https", hostname: "i.vimeocdn.com", pathname: "/video/**" },
    ],
  },
};

export default nextConfig;
