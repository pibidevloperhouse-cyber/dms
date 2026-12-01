import path from "node:path";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const allowedDevOrigins = (process.env.ALLOWED_DEV_ORIGINS || "localhost")
  .split(",")
  .map((origin) => origin.trim())
  .filter(Boolean);

/** @type {import('next').NextConfig} */
const nextConfig = {
  turbopack: {
    root: path.resolve(__dirname),
  },
  allowedDevOrigins,
  async redirects() {
    const isProd = process.env.NODE_ENV === "production";

    return [
      {
        source: '/',
        destination: '/dms',
        permanent: isProd,
      },
      {
        source: '/dms/tracker',
        destination: '/dms/marketplace/tracker',
        permanent: isProd,
      },
      {
        source: '/tasks',
        destination: '/deal-workflow',
        permanent: isProd,
      },
      {
        source: '/tasks/:path*',
        destination: '/deal-workflow',
        permanent: isProd,
      },
    ]
  },
};

export default nextConfig;