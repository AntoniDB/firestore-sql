import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: {
    // Usa los alias de tsconfig.json (p. ej. "@/…" → src/…).
    tsconfigPaths: true,
    alias: {
      // "server-only" lanza error fuera de Next.js; en pruebas se reemplaza por un módulo vacío.
      "server-only": fileURLToPath(new URL("./tests/soporte/server-only.ts", import.meta.url)),
    },
  },
  test: {
    environment: "node",
    include: ["tests/**/*.test.ts"],
  },
});
