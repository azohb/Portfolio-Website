import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // GitHub Pages serves flat files, so there is no Next.js server to optimise
  // images on request. Sources in public/projects are pre-compressed instead.
  output: "export",
  images: { unoptimized: true },
};

export default nextConfig;
