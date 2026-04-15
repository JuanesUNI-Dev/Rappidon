import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactCompiler: true,
  // Paquetes nativos que NO deben ser bundleados por Next.js (serverless)
  serverExternalPackages: ["mysql2", "bcrypt"],
};

export default nextConfig;
