import "dotenv/config";
import { defineConfig } from "prisma/config";

// Prisma 7 ya no carga .env por su cuenta: dotenv/config lo hace aquí.
// DATABASE_URL solo es obligatoria para migraciones e introspección;
// `prisma generate` funciona sin ella.
export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: {
    path: "prisma/migrations",
  },
  datasource: {
    url: process.env.DATABASE_URL,
  },
});
