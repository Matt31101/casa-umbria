import path from "node:path";
import { fileURLToPath } from "node:url";
import type { NextConfig } from "next";

const pagesDir = path.dirname(fileURLToPath(import.meta.url));
const repoRoot = path.resolve(pagesDir, "..");
const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "/casa-umbria";

const nextConfig: NextConfig = {
  output: "export",
  basePath,
  trailingSlash: true,
  images: {
    loader: "custom",
    loaderFile: "./lib/image-loader.ts",
  },
  turbopack: {
    root: repoRoot,
  },
  poweredByHeader: false,
  experimental: {
    optimizePackageImports: ["lucide-react", "framer-motion"],
  },
};

export default nextConfig;
