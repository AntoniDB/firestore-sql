import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Valores por defecto de Next.js 16.4 (create-next-app).
  cacheComponents: true,
  partialPrefetching: true,
  // Imagen Docker mínima para Coolify: copia solo lo necesario a .next/standalone.
  output: "standalone",
  poweredByHeader: false,
};

export default nextConfig;
