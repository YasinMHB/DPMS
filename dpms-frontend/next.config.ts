import type { NextConfig } from "next";

const backend = new URL(
  process.env.DPMS_BACKEND_ORIGIN ?? "http://localhost:5000",
);
if (
  !["http:", "https:"].includes(backend.protocol) ||
  backend.username ||
  backend.password ||
  backend.pathname !== "/" ||
  backend.search ||
  backend.hash
)
  throw new Error(
    "DPMS_BACKEND_ORIGIN must be a plain HTTP(S) origin without credentials",
  );
const nextConfig: NextConfig = {
  ...(process.env.DPMS_DIST_DIR ? { distDir: process.env.DPMS_DIST_DIR } : {}),
  async rewrites() {
    return [
      { source: "/api/:path*", destination: backend.origin + "/api/:path*" },
    ];
  },
};
export default nextConfig;
