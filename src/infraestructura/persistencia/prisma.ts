import "server-only";
import { PrismaPg } from "@prisma/adapter-pg";
import { PrismaClient } from "@/generated/prisma/client";
import { entorno } from "@/compartido/config/entorno";

/**
 * Cliente Prisma único por proceso, creado al primer uso (no al importar),
 * para que `next build` no exija DATABASE_URL.
 * En desarrollo se guarda en globalThis para que la recarga en caliente
 * no abra conexiones nuevas en cada cambio.
 */
const globalParaPrisma = globalThis as unknown as { prisma?: PrismaClient };

export function db(): PrismaClient {
  if (!globalParaPrisma.prisma) {
    const adaptador = new PrismaPg({ connectionString: entorno().DATABASE_URL });
    globalParaPrisma.prisma = new PrismaClient({ adapter: adaptador });
  }
  return globalParaPrisma.prisma;
}
