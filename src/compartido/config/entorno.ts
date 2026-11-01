import "server-only";
import { z } from "zod";

/**
 * Variables de entorno del servidor, validadas una sola vez.
 * Ninguna de estas variables lleva el prefijo NEXT_PUBLIC_: nunca llegan al navegador.
 */
const esquemaEntorno = z.object({
  DATABASE_URL: z.string().url(),
  BETTER_AUTH_SECRET: z.string().min(32, "BETTER_AUTH_SECRET debe tener al menos 32 caracteres"),
  BETTER_AUTH_URL: z.string().url(),
  GOOGLE_CLIENT_ID: z.string().min(1),
  GOOGLE_CLIENT_SECRET: z.string().min(1),
  /** Único correo autorizado a usar la app. */
  CORREO_PERMITIDO: z.string().email().transform((c) => c.toLowerCase()),
  /** Llave maestra AES-256 en base64 (32 bytes). Genera una con: openssl rand -base64 32 */
  LLAVE_CIFRADO: z.string().min(1),
});

export type Entorno = z.infer<typeof esquemaEntorno>;

let cache: Entorno | undefined;

export function entorno(): Entorno {
  if (cache) return cache;
  const resultado = esquemaEntorno.safeParse(process.env);
  if (!resultado.success) {
    const detalle = resultado.error.issues.map((i) => `- ${i.path.join(".")}: ${i.message}`).join("\n");
    throw new Error(`Variables de entorno inválidas:\n${detalle}`);
  }
  cache = resultado.data;
  return cache;
}
