import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { APIError } from "better-auth/api";
import { nextCookies } from "better-auth/next-js";
import { entorno } from "@/compartido/config/entorno";
import { db } from "@/infraestructura/persistencia/prisma";

/**
 * Configuración de Better Auth.
 *
 * - Único método de ingreso: Google.
 * - Solo el correo de CORREO_PERMITIDO puede crear cuenta o abrir sesión.
 *   Se valida en dos puntos (validateUserInfo y creación de sesión) por defensa en profundidad.
 * - Se crea al primer uso para que `next build` no exija las variables de entorno.
 */
function crearAuth() {
  const env = entorno();

  const esCorreoPermitido = (correo: string | null | undefined) =>
    !!correo && correo.toLowerCase() === env.CORREO_PERMITIDO;

  return betterAuth({
    baseURL: env.BETTER_AUTH_URL,
    secret: env.BETTER_AUTH_SECRET,
    database: prismaAdapter(db(), { provider: "postgresql" }),
    emailAndPassword: { enabled: false },
    socialProviders: {
      google: {
        clientId: env.GOOGLE_CLIENT_ID,
        clientSecret: env.GOOGLE_CLIENT_SECRET,
        prompt: "select_account",
      },
    },
    session: {
      expiresIn: 60 * 60 * 24 * 7, // 7 días
      updateAge: 60 * 60 * 24, // renueva una vez al día
    },
    telemetry: { enabled: false },
    user: {
      // Compuerta oficial de Better Auth: se ejecuta al crear el usuario, al vincular una cuenta
      // y en cada ingreso con Google (con el correo fresco del proveedor).
      validateUserInfo: async ({ user: usuario }) => {
        if (!esCorreoPermitido(usuario.email as string | undefined)) {
          return { error: "correo_no_permitido", errorDescription: "Este correo no tiene acceso a la aplicación." };
        }
      },
    },
    databaseHooks: {
      // Defensa en profundidad: ninguna sesión se crea para un correo distinto,
      // aunque llegue por un camino que no pase por validateUserInfo.
      session: {
        create: {
          before: async (sesion) => {
            const usuario = await db().user.findUnique({
              where: { id: sesion.userId },
              select: { email: true },
            });
            if (!esCorreoPermitido(usuario?.email)) {
              throw new APIError("FORBIDDEN", { message: "Este correo no tiene acceso a la aplicación." });
            }
          },
        },
      },
    },
    // Debe ir al final: permite que las server actions fijen cookies de sesión.
    plugins: [nextCookies()],
  });
}

type Auth = ReturnType<typeof crearAuth>;
const globalParaAuth = globalThis as unknown as { auth?: Auth };

export function auth(): Auth {
  if (!globalParaAuth.auth) globalParaAuth.auth = crearAuth();
  return globalParaAuth.auth;
}
